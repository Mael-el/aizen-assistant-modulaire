"""Gestionnaire de plugins.

AIZEN supporte deux mécanismes d'extension:
1. Plugins déclarés en Python (une classe dérivée de Plugin).
2. Plugins découverts dynamiquement dans AIZEN_HOME/plugins/*.py.

Chaque plugin peut enregistrer:
- de nouveaux modèles IA,
- de nouvelles tâches,
- du métadonnées exposées via `aizen plugins list`.
"""
from __future__ import annotations

import importlib.util
import inspect
import sys
from dataclasses import dataclass, field
from pathlib import Path
from typing import Callable, Dict, List, Optional, Any

from ..core.registry import REGISTRY
from ..core.config import Config


@dataclass
class Plugin:
    """Métadonnées d'un plugin."""
    name: str
    version: str = "0.1.0"
    description: str = ""
    author: str = ""
    provides_models: List[str] = field(default_factory=list)
    provides_tasks: List[str] = field(default_factory=list)
    on_load: Optional[Callable] = None
    metadata: Dict[str, Any] = field(default_factory=dict)


class PluginManager:
    """Découverte et chargement des plugins."""

    def __init__(self, config: Optional[Config] = None):
        self.config = config
        self.plugins_dir: Path = (config.plugins_dir if config
                                  else Path("~/.aizen/plugins").expanduser())
        self.loaded: Dict[str, Plugin] = {}

    def discover(self) -> List[Path]:
        if not self.plugins_dir.exists():
            return []
        return sorted(self.plugins_dir.glob("*.py"))

    def load_all(self) -> List[str]:
        loaded = []
        for path in self.discover():
            if path.name.startswith("_"):
                continue
            try:
                self._load_file(path)
                loaded.append(path.stem)
            except Exception as e:
                print(f"[plugin] erreur {path.name}: {e}", file=sys.stderr)
        return loaded

    def _load_file(self, path: Path) -> None:
        mod_name = f"aizen_plugin_{path.stem}"
        spec = importlib.util.spec_from_file_location(mod_name, path)
        if not spec or not spec.loader:
            raise RuntimeError(f"spec_from_file_location a échoué pour {path}")
        mod = importlib.util.module_from_spec(spec)
        sys.modules[mod_name] = mod
        spec.loader.exec_module(mod)
        if hasattr(mod, "register"):
            meta = mod.register(REGISTRY) or {}
            plug = Plugin(
                name=meta.get("name", path.stem),
                version=meta.get("version", "0.1.0"),
                description=meta.get("description", ""),
                author=meta.get("author", ""),
                provides_models=meta.get("models", []),
                provides_tasks=meta.get("tasks", []),
                metadata=meta,
            )
            self.loaded[plug.name] = plug
            REGISTRY.register_plugin(plug.name, {
                "version": plug.version,
                "description": plug.description,
                "provides_models": plug.provides_models,
                "provides_tasks": plug.provides_tasks,
            })

    def list_plugins(self) -> List[Dict[str, Any]]:
        out = []
        for name, p in self.loaded.items():
            out.append({
                "name": p.name,
                "version": p.version,
                "description": p.description,
                "author": p.author,
                "provides_models": p.provides_models,
                "provides_tasks": p.provides_tasks,
            })
        return out

    def info(self, name: str) -> Optional[Plugin]:
        return self.loaded.get(name)
