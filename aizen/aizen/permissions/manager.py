"""Gestionnaire de permissions.

Politiques:
- "open": tout est autorisé (par défaut, pratique pour la démo).
- "ask": demande interactive à la CLI pour chaque action non whitelistée.
- "strict": refuse tout ce qui n'est pas explicitement autorisé.

Les autorisations sont persistées dans permissions.yaml.
"""
from __future__ import annotations

from pathlib import Path
from typing import Dict, Optional, Set

try:
    import yaml
except ImportError:
    yaml = None

from ..audit.logger import AuditLogger
from ..core.config import Config


class PermissionManager:
    """Vérifie et persiste les autorisations d'action."""

    def __init__(self, config: Optional[Config] = None,
                 audit: Optional[AuditLogger] = None):
        self.config = config
        self.audit = audit
        self.policy = config.permission_policy if config else "open"
        self.path: Path = config.permissions_path if config else Path(".aizen_permissions.yaml")
        self.allowed: Set[str] = set()
        self.denied: Set[str] = set()
        self._load()

    def _load(self) -> None:
        if not self.path.exists():
            return
        try:
            text = self.path.read_text(encoding="utf-8")
            data = yaml.safe_load(text) if yaml else _simple_yaml_load(text)
            if isinstance(data, dict):
                self.allowed = set(data.get("allowed", []) or [])
                self.denied = set(data.get("denied", []) or [])
        except Exception as e:
            if self.audit:
                self.audit.log("perms.load_error", {"error": str(e)})

    def _save(self) -> None:
        data = {
            "allowed": sorted(self.allowed),
            "denied": sorted(self.denied),
            "policy": self.policy,
        }
        try:
            self.path.parent.mkdir(parents=True, exist_ok=True)
            text = yaml.safe_dump(data, allow_unicode=True, sort_keys=False) if yaml else _simple_yaml_dump(data)
            self.path.write_text(text, encoding="utf-8")
        except Exception as e:
            if self.audit:
                self.audit.log("perms.save_error", {"error": str(e)})

    def check(self, action: str) -> bool:
        if action in self.denied:
            return False
        if action in self.allowed:
            return True
        if self.policy == "open":
            return True
        if self.policy == "strict":
            return False
        return self._prompt(action)

    def _prompt(self, action: str) -> bool:
        try:
            ans = input(f"Autoriser l'action '{action}'? [y/N] ").strip().lower()
        except EOFError:
            ans = "n"
        granted = ans in ("y", "yes", "o", "oui")
        if granted:
            self.allow(action)
        else:
            self.deny(action)
        return granted

    def allow(self, action: str) -> None:
        self.allowed.add(action)
        self.denied.discard(action)
        self._save()
        if self.audit:
            self.audit.log("perms.allow", {"action": action})

    def deny(self, action: str) -> None:
        self.denied.add(action)
        self.allowed.discard(action)
        self._save()
        if self.audit:
            self.audit.log("perms.deny", {"action": action})

    def list_all(self) -> Dict[str, str]:
        out: Dict[str, str] = {}
        for a in sorted(self.allowed):
            out[a] = "allowed"
        for a in sorted(self.denied):
            out[a] = "denied"
        return out

    def reset(self) -> None:
        self.allowed.clear()
        self.denied.clear()
        self._save()


def _simple_yaml_load(text: str) -> dict:
    data: dict = {}
    current_key = None
    for line in text.splitlines():
        s = line.strip()
        if not s or s.startswith("#"):
            continue
        if s.endswith(":"):
            current_key = s[:-1]
            data[current_key] = []
        elif current_key and s.startswith("- "):
            data[current_key].append(s[2:].strip())
        elif ":" in s:
            k, v = s.split(":", 1)
            data[k.strip()] = v.strip()
    return data


def _simple_yaml_dump(data: dict) -> str:
    out = []
    for k, v in data.items():
        if isinstance(v, list):
            out.append(f"{k}:")
            for item in v:
                out.append(f"  - {item}")
        else:
            out.append(f"{k}: {v}")
    return "\n".join(out) + "\n"
