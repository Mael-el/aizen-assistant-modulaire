"""Registre modulaire central.

Toutes les extensions (modèles, tâches, plugins) s'enregistrent ici.
"""
from __future__ import annotations

from typing import Dict, Type, Any, Callable, List
from dataclasses import dataclass, field


@dataclass
class Registry:
    """Registre global des composants AIZEN."""

    models: Dict[str, Type[Any]] = field(default_factory=dict)
    model_factories: Dict[str, Callable[..., Any]] = field(default_factory=dict)
    tasks: Dict[str, Type[Any]] = field(default_factory=dict)
    plugins: Dict[str, Dict[str, Any]] = field(default_factory=dict)

    def register_model(self, name: str, factory: Callable[..., Any]) -> None:
        self.model_factories[name] = factory

    def list_models(self) -> List[str]:
        return sorted(self.model_factories.keys())

    def get_model(self, name: str, **kwargs) -> Any:
        if name not in self.model_factories:
            raise KeyError(f"Modèle inconnu: {name}. Disponibles: {self.list_models()}")
        return self.model_factories[name](**kwargs)

    def register_task(self, name: str, task_cls: Type[Any]) -> None:
        self.tasks[name] = task_cls

    def list_tasks(self) -> List[str]:
        return sorted(self.tasks.keys())

    def get_task(self, name: str) -> Type[Any]:
        if name not in self.tasks:
            raise KeyError(f"Tâche inconnue: {name}. Disponibles: {self.list_tasks()}")
        return self.tasks[name]

    def register_plugin(self, name: str, metadata: Dict[str, Any]) -> None:
        self.plugins[name] = metadata

    def list_plugins(self) -> List[str]:
        return sorted(self.plugins.keys())

REGISTRY = Registry()
