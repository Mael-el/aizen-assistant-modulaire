"""Plugin d'exemple: ajoute un modèle 'echo' et une tâche 'wordcount'.

Démontre l'architecture modulaire extensible d'AIZEN. Pour activer:
- copier ce fichier dans ~/.aizen/plugins/
- ou le laisser ici pour la démo (PluginManager découvre le dossier).

Un plugin doit définir une fonction `register(registry)` qui retourne
un dictionnaire de métadonnées.
"""
from __future__ import annotations

import time
from typing import Optional, List, Dict

from aizen.models.base import BaseModel, ModelResponse
from aizen.tasks.base import BaseTask, TaskResult


class EchoModel(BaseModel):
    """Modèle trivial: répète le prompt (utile pour tests)."""
    name = "echo"

    def generate(self, prompt: str, *, system: Optional[str] = None,
                 max_tokens: int = 1024, temperature: float = 0.7,
                 history: Optional[List[Dict[str, str]]] = None) -> ModelResponse:
        start = time.perf_counter()
        text = f"[ECHO] {prompt}"
        elapsed = int((time.perf_counter() - start) * 1000)
        return ModelResponse(
            text=text, model=self.name,
            tokens_in=len(prompt.split()), tokens_out=len(text.split()),
            elapsed_ms=elapsed,
        )


class WordCountTask(BaseTask):
    """Compte les mots d'un texte."""
    name = "wordcount"
    description = "Compte le nombre de mots dans un texte."
    requires_permission = False

    def run(self, *, text: str, **kwargs) -> TaskResult:
        if not text:
            return TaskResult(success=False, error="Texte vide.")
        words = text.split()
        return TaskResult(
            success=True,
            output={"words": len(words), "chars": len(text)},
        )


def register(registry):
    """Point d'entrée du plugin."""
    registry.register_model("echo", lambda **kw: EchoModel(**kw))
    registry.register_task("wordcount", WordCountTask)
    return {
        "name": "echo_plugin",
        "version": "1.0.0",
        "description": "Modèle Echo + tâche wordcount (plugin d'exemple).",
        "author": "Projet 03",
        "models": ["echo"],
        "tasks": ["wordcount"],
    }
