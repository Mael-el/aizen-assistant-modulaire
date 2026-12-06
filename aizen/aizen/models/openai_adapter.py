"""Adaptateur OpenAI (GPT-4o, GPT-4o-mini, ...)."""
from __future__ import annotations

import time
from typing import Optional, List, Dict

from .base import BaseModel, ModelResponse


class OpenAIAdapter(BaseModel):
    name = "openai"

    def __init__(self, config=None, audit=None, **kwargs):
        super().__init__(config, audit)
        self.api_key = (config.openai_api_key if config else None) or kwargs.get("api_key")
        self.model_name = (config.openai_model if config else "gpt-4o-mini") or kwargs.get("model", "gpt-4o-mini")
        self._client = None
        if self.api_key:
            try:
                from openai import OpenAI
                self._client = OpenAI(api_key=self.api_key)
            except ImportError:
                if audit:
                    audit.log("model.openai.import_error", {"hint": "pip install openai"})

    @property
    def available(self) -> bool:
        return self._client is not None

    def generate(self, prompt: str, *, system: Optional[str] = None,
                 max_tokens: int = 1024, temperature: float = 0.7,
                 history: Optional[List[Dict[str, str]]] = None) -> ModelResponse:
        if not self.available:
            from .mock import MockModel
            m = MockModel(self.config, self.audit)
            r = m.generate(prompt, system=system, max_tokens=max_tokens,
                           temperature=temperature, history=history)
            r.metadata["fallback"] = "mock"
            r.metadata["reason"] = "openai_not_configured"
            return r

        messages = []
        if system:
            messages.append({"role": "system", "content": system})
        if history:
            messages.extend(history)
        messages.append({"role": "user", "content": prompt})

        start = time.perf_counter()
        try:
            resp = self._client.chat.completions.create(
                model=self.model_name,
                messages=messages,
                max_tokens=max_tokens,
                temperature=temperature,
            )
            elapsed = int((time.perf_counter() - start) * 1000)
            choice = resp.choices[0]
            usage = resp.usage
            return ModelResponse(
                text=choice.message.content or "",
                model=self.model_name,
                tokens_in=usage.prompt_tokens if usage else 0,
                tokens_out=usage.completion_tokens if usage else 0,
                elapsed_ms=elapsed,
                raw={"id": resp.id, "finish_reason": choice.finish_reason},
            )
        except Exception as e:
            if self.audit:
                self.audit.log("model.openai.error", {"error": str(e)})
            from .mock import MockModel
            r = MockModel(self.config, self.audit).generate(
                prompt, system=system, max_tokens=max_tokens,
                temperature=temperature, history=history)
            r.metadata["fallback"] = "mock"
            r.metadata["error"] = str(e)
            return r
