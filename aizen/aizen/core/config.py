"""Configuration centrale d'AIZEN.

Lecture depuis:
1. Variables d'environnement (prioritaire).
2. Fichier .env dans AIZEN_HOME ou cwd.
3. Valeurs par défaut sûres.

Aucune clé API n'est requise pour démarrer: le modèle "mock" fonctionne hors-ligne.
"""
from __future__ import annotations

import os
from pathlib import Path
from dataclasses import dataclass, field
from typing import Optional


def _expand(p: str) -> Path:
    return Path(os.path.expanduser(p)).resolve()


@dataclass
class Config:
    """Configuration persistante d'AIZEN."""

    home: Path = field(default_factory=lambda: _expand("~/.aizen"))
    default_model: str = "mock"
    permission_policy: str = "open"
    audit_level: str = "info"

    api_host: str = "127.0.0.1"
    api_port: int = 8700

    openai_api_key: Optional[str] = None
    openai_model: str = "gpt-4o-mini"
    anthropic_api_key: Optional[str] = None
    anthropic_model: str = "claude-3-5-sonnet-20241022"

    @classmethod
    def load(cls, env_file: Optional[str] = None) -> "Config":
        cfg = cls()
        env_path = None
        if env_file:
            env_path = Path(env_file)
        else:
            for candidate in (Path.cwd() / ".env", _expand("~/.aizen/.env")):
                if candidate.exists():
                    env_path = candidate
                    break
        if env_path and env_path.exists():
            cfg._load_env_file(env_path)
        cfg._load_env()
        cfg.home.mkdir(parents=True, exist_ok=True)
        (cfg.home / "plugins").mkdir(exist_ok=True)
        return cfg

    def _load_env_file(self, path: Path) -> None:
        for line in path.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            k, v = line.split("=", 1)
            os.environ.setdefault(k.strip(), v.strip())

    def _load_env(self) -> None:
        if v := os.environ.get("AIZEN_HOME"):
            self.home = _expand(v)
        if v := os.environ.get("AIZEN_DEFAULT_MODEL"):
            self.default_model = v
        if v := os.environ.get("AIZEN_PERMISSION_POLICY"):
            self.permission_policy = v
        if v := os.environ.get("AIZEN_AUDIT_LEVEL"):
            self.audit_level = v
        if v := os.environ.get("AIZEN_API_HOST"):
            self.api_host = v
        if v := os.environ.get("AIZEN_API_PORT"):
            try:
                self.api_port = int(v)
            except ValueError:
                pass
        self.openai_api_key = os.environ.get("OPENAI_API_KEY") or self.openai_api_key
        if v := os.environ.get("OPENAI_MODEL"):
            self.openai_model = v
        self.anthropic_api_key = os.environ.get("ANTHROPIC_API_KEY") or self.anthropic_api_key
        if v := os.environ.get("ANTHROPIC_MODEL"):
            self.anthropic_model = v

    @property
    def audit_log_path(self) -> Path:
        return self.home / "audit.log"

    @property
    def history_path(self) -> Path:
        return self.home / "history.jsonl"

    @property
    def permissions_path(self) -> Path:
        return self.home / "permissions.yaml"

    @property
    def plugins_dir(self) -> Path:
        return self.home / "plugins"
