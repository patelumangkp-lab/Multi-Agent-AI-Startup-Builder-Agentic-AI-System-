"""
Multi-provider LLM service with automatic fallback chain.
Providers: Groq (fast) → Gemini (planning) → OpenRouter → Together AI
"""

import os
import json
import asyncio
import aiohttp
from pathlib import Path
from typing import Optional

from dotenv import load_dotenv

# Ensure .env is loaded even in uvicorn reloader subprocess
_env_path = Path(__file__).resolve().parent.parent.parent / ".env"
load_dotenv(_env_path, override=True)

from utils.logger import get_logger

logger = get_logger(__name__)

# Debug: verify keys are loaded
_groq = os.getenv("GROQ_API_KEY", "")
_gemini = os.getenv("GEMINI_API_KEY", "")
_openrouter = os.getenv("OPENROUTER_API_KEY", "")
_together = os.getenv("TOGETHER_API_KEY", "")

def mask_key(k: str) -> str:
    if not k: return "NO"
    if len(k) <= 8: return "YES (too short)"
    return f"YES ({k[:4]}...{k[-4:]})"

logger.info(f"LLM keys loaded — Groq: {mask_key(_groq)}, Gemini: {mask_key(_gemini)}, OpenRouter: {mask_key(_openrouter)}, Together: {mask_key(_together)}")


class LLMService:
    """Handles LLM calls across multiple providers with smart fallback."""

    PROVIDERS = {
        "groq": {
            "url": "https://api.groq.com/openai/v1/chat/completions",
            "model": "llama-3.3-70b-versatile",
            "env_key": "GROQ_API_KEY",
        },
        "gemini": {
            "url": "https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
            "model": "gemini-2.0-flash",
            "env_key": "GEMINI_API_KEY",
        },
        "openrouter": {
            "url": "https://openrouter.ai/api/v1/chat/completions",
            "model": "meta-llama/llama-3.3-70b-instruct",
            "env_key": "OPENROUTER_API_KEY",
        },
        "together": {
            "url": "https://api.together.xyz/v1/chat/completions",
            "model": "meta-llama/Llama-3.3-70B-Instruct-Turbo",
            "env_key": "TOGETHER_API_KEY",
        },
    }

    # Task → preferred provider mapping
    TASK_ROUTING = {
        "fast_reasoning": ["groq", "together", "openrouter"],
        "planning": ["gemini", "groq", "openrouter"],
        "analysis": ["groq", "gemini", "openrouter"],
        "creative": ["gemini", "openrouter", "groq"],
        "default": ["groq", "gemini", "openrouter", "together"],
    }

    def __init__(self):
        self._session: Optional[aiohttp.ClientSession] = None

    async def _get_session(self) -> aiohttp.ClientSession:
        if self._session is None or self._session.closed:
            self._session = aiohttp.ClientSession(
                timeout=aiohttp.ClientTimeout(total=60)
            )
        return self._session

    async def close(self):
        if self._session and not self._session.closed:
            await self._session.close()

    def _get_api_key(self, provider: str) -> Optional[str]:
        env_key = self.PROVIDERS[provider]["env_key"]
        return os.getenv(env_key)

    async def _call_groq(self, prompt: str, system_prompt: str = "") -> str:
        api_key = self._get_api_key("groq")
        if not api_key:
            raise ValueError("GROQ_API_KEY not set")
        
        session = await self._get_session()
        cfg = self.PROVIDERS["groq"]
        
        messages = []
        if system_prompt:
            messages.append({"role": "system", "content": system_prompt})
        messages.append({"role": "user", "content": prompt})

        async with session.post(
            cfg["url"],
            headers={"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"},
            json={"model": cfg["model"], "messages": messages, "temperature": 0.7, "max_tokens": 4096},
        ) as resp:
            if resp.status != 200:
                text = await resp.text()
                raise Exception(f"Groq API error {resp.status}: {text}")
            data = await resp.json()
            return data["choices"][0]["message"]["content"]

    async def _call_gemini(self, prompt: str, system_prompt: str = "") -> str:
        api_key = self._get_api_key("gemini")
        if not api_key:
            raise ValueError("GEMINI_API_KEY not set")
        
        session = await self._get_session()
        cfg = self.PROVIDERS["gemini"]
        url = cfg["url"].format(model=cfg["model"]) + f"?key={api_key}"

        full_prompt = f"{system_prompt}\n\n{prompt}" if system_prompt else prompt
        payload = {
            "contents": [{"parts": [{"text": full_prompt}]}],
            "generationConfig": {"temperature": 0.7, "maxOutputTokens": 4096},
        }

        async with session.post(url, json=payload) as resp:
            if resp.status != 200:
                text = await resp.text()
                raise Exception(f"Gemini API error {resp.status}: {text}")
            data = await resp.json()
            return data["candidates"][0]["content"]["parts"][0]["text"]

    async def _call_openai_compatible(self, provider: str, prompt: str, system_prompt: str = "") -> str:
        api_key = self._get_api_key(provider)
        if not api_key:
            raise ValueError(f"{self.PROVIDERS[provider]['env_key']} not set")
        
        session = await self._get_session()
        cfg = self.PROVIDERS[provider]

        messages = []
        if system_prompt:
            messages.append({"role": "system", "content": system_prompt})
        messages.append({"role": "user", "content": prompt})

        headers = {"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"}
        if provider == "openrouter":
            headers["HTTP-Referer"] = "https://agi-startup-builder.app"

        async with session.post(
            cfg["url"],
            headers=headers,
            json={"model": cfg["model"], "messages": messages, "temperature": 0.7, "max_tokens": 4096},
        ) as resp:
            if resp.status != 200:
                text = await resp.text()
                raise Exception(f"{provider} API error {resp.status}: {text}")
            data = await resp.json()
            return data["choices"][0]["message"]["content"]

    async def generate(
        self,
        prompt: str,
        system_prompt: str = "",
        task_type: str = "default",
        max_retries: int = 3,
        is_json: bool = False,
    ) -> str:
        """
        Generate text using LLM with automatic provider fallback.
        
        Args:
            prompt: The user/task prompt
            system_prompt: System-level instructions
            task_type: One of 'fast_reasoning', 'planning', 'analysis', 'creative', 'default'
            max_retries: Max retries per provider for rate-limited (429) responses
            is_json: Whether the expected response must be JSON
        
        Returns:
            Generated text response
        """
        providers = self.TASK_ROUTING.get(task_type, self.TASK_ROUTING["default"])
        last_error = None

        for provider in providers:
            if not self._get_api_key(provider):
                logger.debug(f"Skipping {provider} — no API key")
                continue
            
            for attempt in range(1, max_retries + 1):
                try:
                    logger.info(f"Calling LLM provider: {provider} (task: {task_type}, attempt: {attempt})")
                    if provider == "gemini":
                        result = await self._call_gemini(prompt, system_prompt)
                    elif provider == "groq":
                        result = await self._call_groq(prompt, system_prompt)
                    else:
                        result = await self._call_openai_compatible(provider, prompt, system_prompt)
                    
                    logger.info(f"LLM response received from {provider} ({len(result)} chars)")
                    return result
                except Exception as e:
                    last_error = e
                    error_str = str(e)
                    
                    # Retry on rate-limit (429) errors with exponential backoff
                    if "429" in error_str or "rate" in error_str.lower() or "quota" in error_str.lower():
                        if attempt < max_retries:
                            wait_time = 2 ** attempt  # 2s, 4s, 8s
                            logger.warning(f"Provider {provider} rate-limited (attempt {attempt}/{max_retries}), retrying in {wait_time}s...")
                            await asyncio.sleep(wait_time)
                            continue
                    
                    logger.warning(f"Provider {provider} failed (attempt {attempt}): {e}")
                    break  # Non-retryable error, move to next provider

        # If all providers fail, return a structured fallback
        logger.error(f"All LLM providers failed. Last error: {last_error}")
        return self._fallback_response(prompt, task_type, is_json)

    def _fallback_response(self, prompt: str, task_type: str, is_json: bool) -> str:
        """Generate a structured fallback when no LLM provider is available."""
        if is_json:
            return json.dumps({
                "status": "fallback",
                "message": f"Fallback content for {task_type}. Configure API keys.",
                "analysis": "This is a placeholder response.",
                "score": 50,
                "score_breakdown": {"Market": 50, "Product": 50, "Technical": 50},
                "idea_summary": "Placeholder",
                "execution_plan": ["Phase 1: Setup", "Phase 2: Launch"],
                "executive_summary": "System running in fallback mode."
            })

        return (
            f"[AI Analysis - {task_type.replace('_', ' ').title()}]\n\n"
            f"Based on the provided information, here is a preliminary analysis:\n\n"
            f"The concept shows potential in the described market. Key considerations include:\n"
            f"• Market validation through customer interviews\n"
            f"• Technical feasibility assessment\n"
            f"• Competitive landscape analysis\n"
            f"• Financial modeling with conservative assumptions\n\n"
            f"Note: This is a fallback response. Configure API keys for AI-powered analysis."
        )


# Global singleton instance
llm_service = LLMService()
