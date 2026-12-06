"""Modèle Mock — fonctionne hors-ligne, sans clé API."""
from __future__ import annotations

import time
import re
from typing import Optional, List, Dict

from .base import BaseModel, ModelResponse


class MockModel(BaseModel):
    name = "mock"

    def generate(self, prompt: str, *, system: Optional[str] = None,
                 max_tokens: int = 1024, temperature: float = 0.7,
                 history: Optional[List[Dict[str, str]]] = None) -> ModelResponse:
        start = time.perf_counter()
        text = self._respond(prompt, history)
        elapsed = int((time.perf_counter() - start) * 1000)
        return ModelResponse(
            text=text,
            model=self.name,
            tokens_in=len(prompt.split()),
            tokens_out=len(text.split()),
            elapsed_ms=elapsed,
            metadata={"offline": True},
        )

    def _respond(self, prompt: str, history) -> str:
        p = prompt.strip()
        low = p.lower()

        if re.match(r"^(bonjour|salut|hello|hi|coucho|hey)[!?\s]?", low):
            return ("Bonjour. Je suis AIZEN (modèle mock). "
                    "Je fonctionne hors-ligne pour la démonstration. "
                    "Configurez OPENAI_API_KEY ou ANTHROPIC_API_KEY pour activer "
                    "un modèle réel.")

        if "aide" in low or "help" in low or "que sais-tu faire" in low:
            return (
                "AIZEN peut:\n"
                "1. Converser (modèle IA)\n"
                "2. Exécuter des tâches: `aizen task list`\n"
                "3. Analyser des fichiers: `aizen analyze <fichier>`\n"
                "4. Gérer les permissions: `aizen perms list`\n"
                "5. Consulter l'historique: `aizen history`\n"
                "6. Démarrer l'API: `aizen api`"
            )

        if len(p) > 200:
            sentences = re.split(r"(?<=[.!?])\s+", p)
            first = sentences[0] if sentences else p[:120]
            return f"[Mock] Résumé: {first} ({len(sentences)} phrases, {len(p)} caractères)."

        m = re.match(r"^[\d\s\+\-\*\/\(\)\.]+$", p)
        if m and any(op in p for op in "+-*/"):
            try:
                result = eval(p, {"__builtins__": {}}, {})
                return f"[Mock] {p} = {result}"
            except Exception:
                pass

        return (f"[Mock] Vous avez dit: « {p[:200]} ».\n"
                f"(Modèle hors-ligne — {len(p)} caractères reçus.)")
