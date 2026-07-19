import json
import time
import asyncio
from typing import List, Optional, Dict, Any, AsyncGenerator
from openai import AsyncOpenAI
from httpx import Timeout
from app.config import settings


def log(msg: str):
    ts = time.strftime("%H:%M:%S")
    print(f"[{ts}] {msg}")


class OpenAIService:
    def __init__(self):
        client_kwargs = {
            "api_key": settings.ai_api_key,
            "max_retries": 0,
            "timeout": Timeout(30.0, connect=10.0),
        }
        if settings.openai_base_url:
            client_kwargs["base_url"] = settings.openai_base_url
        self.client = AsyncOpenAI(**client_kwargs)
        self.model = settings.openai_model
        log(f"OpenAIService initialized with model={self.model} base_url={settings.openai_base_url}")
        log(f"API key set: {bool(settings.ai_api_key)}")

    async def chat(
        self,
        messages: List[Dict[str, str]],
        system_prompt: Optional[str] = None,
        response_format: Optional[Dict] = None,
        temperature: float = 0.7,
        stream: bool = False,
    ) -> str:
        full_messages = []
        if system_prompt:
            full_messages.append({"role": "system", "content": system_prompt})
        full_messages.extend(messages)

        kwargs = {
            "model": self.model,
            "messages": full_messages,
            "temperature": temperature,
        }
        if response_format:
            kwargs["response_format"] = response_format

        log(f"Calling AI model={self.model} messages={len(full_messages)}")
        t0 = time.time()
        try:
            response = await asyncio.wait_for(
                self.client.chat.completions.create(**kwargs),
                timeout=60,
            )
            elapsed = time.time() - t0
            content = response.choices[0].message.content or ""
            log(f"AI response OK ({elapsed:.1f}s) length={len(content)}")
            return content
        except asyncio.TimeoutError:
            elapsed = time.time() - t0
            log(f"AI call TIMED OUT ({elapsed:.1f}s)")
            return "[Error: AI request timed out]"
        except Exception as e:
            elapsed = time.time() - t0
            log(f"AI call FAILED ({elapsed:.1f}s): {e}")
            return f"[Error calling AI: {e}]"

    async def stream_chat(
        self,
        messages: List[Dict[str, str]],
        system_prompt: Optional[str] = None,
        temperature: float = 0.7,
    ) -> AsyncGenerator[str, None]:
        full_messages = []
        if system_prompt:
            full_messages.append({"role": "system", "content": system_prompt})
        full_messages.extend(messages)

        try:
            stream = await self.client.chat.completions.create(
                model=self.model,
                messages=full_messages,
                temperature=temperature,
                stream=True,
            )
            async for chunk in stream:
                if chunk.choices[0].delta.content:
                    yield chunk.choices[0].delta.content
        except asyncio.TimeoutError:
            yield "[Error: AI stream timed out]"
        except Exception as e:
            yield f"[Error calling AI: {e}]"

    async def structured_output(
        self,
        messages: List[Dict[str, str]],
        system_prompt: Optional[str] = None,
        schema: Optional[type] = None,
        temperature: float = 0.7,
    ):
        full_messages = []
        if system_prompt:
            full_messages.append({"role": "system", "content": system_prompt})
        full_messages.extend(messages)

        response = await self.client.beta.chat.completions.parse(
            model=self.model,
            messages=full_messages,
            response_format=schema,
            temperature=temperature,
        )
        return response.choices[0].message.parsed
