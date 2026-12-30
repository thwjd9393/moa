"""Text only. No SDK is initialized at import time."""

import os
from dataclasses import dataclass
from pathlib import Path

from dotenv import dotenv_values

KEYS = {
    "openai": "OPENAI_API_KEY",
    "gemini": "GEMINI_API_KEY",
    "claude": "ANTHROPIC_API_KEY",
}
# USD per million tokens, standard text, short context
RATES = {
    "gpt-6-luna": ("openai", 0.1, 0.5),
    "gpt-6.1-terra": ("openai", 1, 5),
    "gemini-4-neon": ("gemini", 3, 15),
    "gemini-4-carbon": ("gemini", 4, 20),
    "claude-haiku-4-5": ("claude", 1, 5),
    "claude-sonnet-4-6": ("claude", 3, 15),
}
LIMIT = 1024


@dataclass(frozen=True)
class Reply:
    text: str
    inputs: int
    outputs: int


def key(provider):
    name = KEYS[provider]
    values = dotenv_values(
        Path(__file__).resolve().parents[4] / ".env",
        encoding="utf-8-sig",
        interpolate=False,
    )
    return (os.getenv(name, values.get(name)) or "").strip()


async def sdk(model, prompt):
    provider = RATES[model][0]
    secret = key(provider)
    if not secret:
        raise RuntimeError("disconnected")
    if provider == "openai":
        from openai import AsyncOpenAI

        async with AsyncOpenAI(api_key=secret, max_retries=0, timeout=30) as client:
            r = await client.responses.create(
                model=model, input=prompt, store=False, max_output_tokens=LIMIT
            )
            return Reply(r.output_text, r.usage.input_tokens, r.usage.output_tokens)
    if provider == "gemini":
        from google import genai
        from google.genai import types

        http = types.HttpOptions(
            timeout=30000, retry_options=types.HttpRetryOptions(attempts=1)
        )
        async with genai.Client(api_key=secret, http_options=http).aio as client:
            r = await client.models.generate_content(
                model=model, contents=prompt, config={"max_output_tokens": LIMIT}
            )
            u = r.usage_metadata
            return Reply(
                r.text, u.prompt_token_count, u.total_token_count - u.prompt_token_count
            )
    from anthropic import AsyncAnthropic

    async with AsyncAnthropic(api_key=secret, max_retries=0, timeout=30) as client:
        r = await client.messages.create(
            model=model,
            max_tokens=LIMIT,
            messages=[{"role": "user", "content": prompt}],
        )
        return Reply(
            "".join(b.text for b in r.content if b.type == "text"),
            r.usage.input_tokens,
            r.usage.output_tokens,
        )
