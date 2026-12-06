"""Interface de base pour tous les modèles IA."""
from __future__ import annotations

from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from typing import Optional, List, Dict, Any


@dataclass
class ModelResponse:
    """Réponse normalisée d'un modèle IA."""
    text: str
    model: str
    tokens_in: int = 0
    tokens_out: int = 0
    elapsed_ms: int = 0
    raw: Optional[Dict[str, Any]] = None
    metadata: Dict[str, Any] = field(default_factory=dict)

    def __str__(self) -> str:
        return self.text


class BaseModel(ABC):
    """Tous les adaptateurs IA héritent de cette classe."""

    name: str = "base"

    def __init__(self, config=None, audit=None, **kwargs):
        self.config = config
        self.audit = audit

    @abstractmethod
    def generate(self, prompt: str, *, system: Optional[str] = None,
                 max_tokens: int = 1024, temperature: float = 0.7,
                 history: Optional[List[Dict[str, str]]] = None) -> ModelResponse:
        """Génère une réponse à partir d'un prompt."""

    def stream(self, prompt: str, **kwargs):
        """Génère en streaming (par défaut: délègue à generate)."""
        resp = self.generate(prompt, **kwargs)
        yield resp.text

    def __repr__(self) -> str:
        return f"<{self.__class__.__name__} name={self.name!r}>"
