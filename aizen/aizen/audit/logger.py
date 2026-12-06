"""Journal d'audit — historique JSONL des actions.

Chaque entrée contient: timestamp ISO, niveau, action, détails, SHA-256 court
pour preuve d'intégrité (chaînage optionnel).

Format:
    {"ts": "2026-12-02T...", "level": "info", "action": "chat.send", "details": {...}, "hash": "a1b2..."}
"""
from __future__ import annotations

import hashlib
import json
import time
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional

from ..core.config import Config


class AuditLogger:
    """Journal d'audit persistant."""

    def __init__(self, config: Optional[Config] = None):
        self.config = config
        self.path: Path = config.audit_log_path if config else Path("audit.log")
        self.history_path: Path = config.history_path if config else Path("history.jsonl")
        self.level = (config.audit_level if config else "info")
        self._levels = {"info": 1, "debug": 2, "verbose": 3}
        self.path.parent.mkdir(parents=True, exist_ok=True)
        self._prev_hash = self._last_hash()

    def _last_hash(self) -> str:
        """Retourne le hash de la dernière entrée, pour chaîner les sessions."""
        if not self.path.exists():
            return ""
        try:
            lines = self.path.read_text(encoding="utf-8").splitlines()
            for line in reversed(lines):
                if not line.strip():
                    continue
                e = json.loads(line)
                return e.get("hash", "")
        except Exception:
            return ""
        return ""

    def log(self, action: str, details: Dict[str, Any]) -> None:
        entry = {
            "ts": datetime.now(timezone.utc).isoformat(timespec="seconds"),
            "level": self.level,
            "action": action,
            "details": details,
        }
        raw = json.dumps(entry, sort_keys=True, default=str)
        h = hashlib.sha256((self._prev_hash + raw).encode("utf-8")).hexdigest()[:16]
        entry["hash"] = h
        self._prev_hash = h
        with self.path.open("a", encoding="utf-8") as f:
            f.write(json.dumps(entry, default=str, ensure_ascii=False) + "\n")
        if action.startswith(("chat.", "task.", "analyze.", "perms.")):
            with self.history_path.open("a", encoding="utf-8") as f:
                f.write(json.dumps(entry, default=str, ensure_ascii=False) + "\n")

    def tail(self, limit: int = 20) -> List[Dict[str, Any]]:
        if not self.path.exists():
            return []
        lines = self.path.read_text(encoding="utf-8").splitlines()
        out = []
        for line in lines[-limit:]:
            try:
                out.append(json.loads(line))
            except json.JSONDecodeError:
                continue
        return out

    def search(self, action_prefix: str, limit: int = 50) -> List[Dict[str, Any]]:
        if not self.path.exists():
            return []
        out = []
        for line in self.path.read_text(encoding="utf-8").splitlines():
            try:
                e = json.loads(line)
                if e.get("action", "").startswith(action_prefix):
                    out.append(e)
                    if len(out) >= limit:
                        break
            except json.JSONDecodeError:
                continue
        return out

    def stats(self) -> Dict[str, int]:
        if not self.path.exists():
            return {}
        counts: Dict[str, int] = {}
        for line in self.path.read_text(encoding="utf-8").splitlines():
            try:
                e = json.loads(line)
                a = e.get("action", "")
                key = a.split(".", 1)[0]
                counts[key] = counts.get(key, 0) + 1
            except json.JSONDecodeError:
                continue
        return counts

    def clear(self) -> None:
        self.path.unlink(missing_ok=True)
        self.history_path.unlink(missing_ok=True)
        self._prev_hash = ""
