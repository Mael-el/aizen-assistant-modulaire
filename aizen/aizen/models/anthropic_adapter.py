"""Adaptateur Anthropic (Claude 3.5 Sonnet, Claude 3 Opus, ...)."""
from __future__ import annotations

import time
from typing import Optional, List, Dict

from .base import BaseModel, ModelResponse


class AnthropicAdapter(BaseModel):
    name = "anthropic"

    def __init__(self, config=None, audit=None, **kwargs):
        super().__init__(config, audit)
        self.api_key = (config.anthropic_api_key if config else None) or kwargs.get("api_key")
        self.model_name = (config.anthropic_model if config else "claude-3-5-sonnet-20241022") or kwargs.get("model", "claude-3-5-sonnet-20241022")
        self._client = None
        if self.api_key:
            try:
                import anthropic
                self._client = anthropic.Anthropic(api_key=self.api_key)
            except ImportError:
                if audit:
                    audit.log("model.anthropic.import_error", {"hint": "pip install anthropic"})

    @property
    def available(self) -> bool:
        return self._client is not None

    def generate(self, prompt: str, *, system: Optional[str] = None,
                 max_tokens: int = 1024, temperature: float = 0.7,
                 history: Optional[List[Dict[str, str]]] = None) -> ModelResponse:
        if not self.available:
            from .mock import MockModel
            r = MockModel(self.config, self.audit).generate(
                prompt, system=system, max_tokens=max_tokens,
                temperature=temperature, history=history)
            r.metadata["fallback"] = "mock"
            r.metadata["reason"] = "anthropic_not_configured"
            return r

        messages = []
        if history:
            messages.extend(history)
        messages.append({"role": "user", "content": prompt})

        start = time.perf_counter()
        try:
            kwargs = dict(
                model=self.model_name,
                messages=messages,
                max_tokens=max_tokens,
                temperature=temperature,
            )
            if system:
                kwargs["system"] = system
            resp = self._client.messages.create(**kwargs)
            elapsed = int((time.perf_counter() - start) * 1000)
            text = "".join(b.text for b in resp.content if hasattr(b, "text"))
            return ModelResponse(
                text=text,
                model=self.model_name,
                tokens_in=resp.usage.input_tokens if resp.usage else 0,
                tokens_out=resp.usage.output_tokens if resp.usage else 0,
                elapsed_ms=elapsed,
                raw={"id": resp.id, "stop_reason": resp.stop_reason},
            )
        except Exception as e:
            if self.audit:
                self.audit.log("model.anthropic.error", {"error": str(e)})
            from .mock import MockModel
            r = MockModel(self.config, self.audit).generate(
                prompt, system=system, max_tokens=max_tokens,
                temperature=temperature, history=history)
            r.metadata["fallback"] = "mock"
            r.metadata["error"] = str(e)
            return r
