"""Enregistre tous les modèles IA et plugins builtin dans le registre.

Ce module est importé automatiquement par `aizen.cli` et `aizen.api.server`
pour garantir que toutes les briques sont disponibles.
"""
from __future__ import annotations

from .core.registry import REGISTRY
from .models.mock import MockModel
from .models.openai_adapter import OpenAIAdapter
from .models.anthropic_adapter import AnthropicAdapter
from .tasks import builtin  # noqa: F401 — enregistre les tâches
from .plugins.manager import PluginManager
from .core.config import Config


def register_all(config: Config) -> None:
    """Enregistre modèles + tâches + plugins discovery."""
    REGISTRY.register_model("mock", lambda **kw: MockModel(**kw))
    REGISTRY.register_model("openai", lambda **kw: OpenAIAdapter(**kw))
    REGISTRY.register_model("anthropic", lambda **kw: AnthropicAdapter(**kw))
    try:
        pm = PluginManager(config)
        pm.load_all()
    except Exception:
        pass
