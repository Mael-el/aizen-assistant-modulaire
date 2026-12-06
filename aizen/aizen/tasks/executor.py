"""Exécuteur de tâches — orchestre l'exécution et la journalisation."""
from __future__ import annotations

import time
from typing import Dict, Any, List

from .base import BaseTask, TaskResult


class TaskExecutor:
    def __init__(self, config=None, audit=None, permissions=None, model=None):
        self.config = config
        self.audit = audit
        self.permissions = permissions
        self.model = model

    def available(self) -> List[str]:
        from ..core.registry import REGISTRY
        return REGISTRY.list_tasks()

    def execute(self, name: str, **params) -> TaskResult:
        from ..core.registry import REGISTRY
        try:
            task_cls = REGISTRY.get_task(name)
        except KeyError as e:
            return TaskResult(success=False, error=str(e), elapsed_ms=0)

        task = task_cls(config=self.config, audit=self.audit,
                        permissions=self.permissions, model=self.model)

        if task.requires_permission and self.permissions:
            decision = self.permissions.check(f"task.{name}")
            if not decision.allowed:
                if self.audit:
                    self.audit.log("task.denied", {"name": name, "reason": decision.reason})
                return TaskResult(success=False, error=f"Permission refusée: {decision.reason}", elapsed_ms=0)

        if self.audit:
            self.audit.log("task.start", {"name": name, "params": params})

        start = time.perf_counter()
        try:
            result = task.run(**params)
            result.elapsed_ms = int((time.perf_counter() - start) * 1000)
            if self.audit:
                self.audit.log("task.end", {"name": name, "success": result.success, "elapsed_ms": result.elapsed_ms})
            return result
        except Exception as e:
            elapsed = int((time.perf_counter() - start) * 1000)
            if self.audit:
                self.audit.log("task.error", {"name": name, "error": str(e)})
            return TaskResult(success=False, error=str(e), elapsed_ms=elapsed)
