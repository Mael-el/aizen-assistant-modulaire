"""
AIZEN — Assistant intelligent modulaire.

AIZEN est un assistant IA conçu comme un véritable outil informatique:
- Interface CLI (aizen) et API REST (FastAPI).
- Intégration de plusieurs modèles IA (mock, OpenAI, Anthropic).
- Exécution de tâches automatisées.
- Analyse de fichiers et de données.
- Gestion des permissions.
- Historique, journalisation et audit des actions.
- Architecture modulaire extensible (plugins).
"""

from .core.config import Config
from .core.assistant import Assistant
from .core.registry import Registry

__version__ = "1.0.0"
__all__ = ["Config", "Assistant", "Registry", "__version__"]
