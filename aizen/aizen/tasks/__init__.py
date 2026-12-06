"""Tâches automatisées builtin."""
from .base import BaseTask, TaskResult
from .executor import TaskExecutor
from . import builtin  # enregistre les tâches

__all__ = ["BaseTask", "TaskResult", "TaskExecutor"]
