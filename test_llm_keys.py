"""Quick test of all LLM API keys."""
import asyncio
import aiohttp
import os
from dotenv import load_dotenv

load_dotenv(r"d:\AGI\Finel Project2\Finel Project2\.env")

async def test_groq():
    key = os.getenv("GROQ_API_KEY")
    print(f"GROQ_API_KEY present: {bool(key)}, value starts with: {key[:10] if key else 'N/A'}...")
    async with aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=15)) as s:
        async with s.post(
            "https://api.groq.com/openai/v1/chat/completions",
            headers={"Authorization": f"Bearer {key}", "Content-Type": "application/json"},
            json={"model": "llama-3.3-70b-versatile", "messages": [{"role": "user", "content": "Say hello in 5 words"}], "max_tokens": 50},
        ) as r:
            print(f"Groq status: {r.status}")
            text = await r.text()
            print(f"Groq response: {text[:300]}")

async def test_gemini():
    key = os.getenv("GEMINI_API_KEY")
    print(f"\nGEMINI_API_KEY present: {bool(key)}, value starts with: {key[:10] if key else 'N/A'}...")
    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key={key}"
    async with aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=15)) as s:
        async with s.post(url, json={"contents": [{"parts": [{"text": "Say hello in 5 words"}]}], "generationConfig": {"maxOutputTokens": 50}}) as r:
            print(f"Gemini status: {r.status}")
            text = await r.text()
            print(f"Gemini response: {text[:300]}")

async def test_openrouter():
    key = os.getenv("OPENROUTER_API_KEY")
    print(f"\nOPENROUTER_API_KEY present: {bool(key)}, value starts with: {key[:10] if key else 'N/A'}...")
    async with aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=15)) as s:
        async with s.post(
            "https://openrouter.ai/api/v1/chat/completions",
            headers={"Authorization": f"Bearer {key}", "Content-Type": "application/json"},
            json={"model": "meta-llama/llama-3.3-70b-instruct", "messages": [{"role": "user", "content": "Say hello in 5 words"}], "max_tokens": 50},
        ) as r:
            print(f"OpenRouter status: {r.status}")
            text = await r.text()
            print(f"OpenRouter response: {text[:300]}")

async def test_together():
    key = os.getenv("TOGETHER_API_KEY")
    print(f"\nTOGETHER_API_KEY present: {bool(key)}, value starts with: {key[:10] if key else 'N/A'}...")
    async with aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=15)) as s:
        async with s.post(
            "https://api.together.xyz/v1/chat/completions",
            headers={"Authorization": f"Bearer {key}", "Content-Type": "application/json"},
            json={"model": "meta-llama/Llama-3.3-70B-Instruct-Turbo", "messages": [{"role": "user", "content": "Say hello in 5 words"}], "max_tokens": 50},
        ) as r:
            print(f"Together status: {r.status}")
            text = await r.text()
            print(f"Together response: {text[:300]}")

async def main():
    for test_fn in [test_groq, test_gemini, test_openrouter, test_together]:
        try:
            await test_fn()
        except Exception as e:
            print(f"ERROR: {e}")

asyncio.run(main())
