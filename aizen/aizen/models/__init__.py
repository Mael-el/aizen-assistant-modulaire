"""Adaptateurs de modèles IA."""
from .base import BaseModel, ModelResponse
from .mock import MockModel
from .openai_adapter import OpenAIAdapter
from .anthropic_adapter import AnthropicAdapter

__all__ = ["BaseModel", "ModelResponse", "MockModel", "OpenAIAdapter", "AnthropicAdapter"]
