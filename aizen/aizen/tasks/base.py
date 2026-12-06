"""Interface de base pour les tâches automatisées."""
from __future__ import annotations

from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from typing import Optional, Dict, Any


@dataclass
class TaskResult:
    success: bool
    output: Dict[str, Any] = field(default_factory=dict)
    error: Optional[str] = None
    elapsed_ms: int = 0


class BaseTask(ABC):
    name: str = "base"
    description: str = ""
    requires_permission: bool = False

    def __init__(self, config=None, audit=None, permissions=None, model=None):
        self.config = config
        self.audit = audit
        self.permissions = permissions
        self.model = model

    @abstractmethod
    def run(self, **params) -> TaskResult:
        """Exécute la tâche avec les paramètres donnés."""
