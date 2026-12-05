"""Core: configuration, assistant principal, registre modulaire."""
from .config import Config
from .assistant import Assistant
from .registry import Registry

__all__ = ["Config", "Assistant", "Registry"]
