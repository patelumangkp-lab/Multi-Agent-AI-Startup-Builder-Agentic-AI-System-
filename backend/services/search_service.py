"""
Web search service for market research and competitor analysis.
Providers: Tavily (primary) → SerpAPI (fallback).
"""

import os
import aiohttp
from typing import Optional, List, Dict
from utils.logger import get_logger

logger = get_logger(__name__)


class SearchService:
    """Handles web searches for market research and competitive analysis."""

    def __init__(self):
        self._session: Optional[aiohttp.ClientSession] = None

    async def _get_session(self) -> aiohttp.ClientSession:
        if self._session is None or self._session.closed:
            self._session = aiohttp.ClientSession(
                timeout=aiohttp.ClientTimeout(total=30)
            )
        return self._session

    async def close(self):
        if self._session and not self._session.closed:
            await self._session.close()

    async def search_tavily(self, query: str, max_results: int = 5) -> List[Dict]:
        """Search using Tavily API."""
        api_key = os.getenv("TAVILY_API_KEY")
        if not api_key:
            raise ValueError("TAVILY_API_KEY not set")

        session = await self._get_session()
        async with session.post(
            "https://api.tavily.com/search",
            json={
                "api_key": api_key,
                "query": query,
                "max_results": max_results,
                "search_depth": "advanced",
                "include_answer": True,
            },
        ) as resp:
            if resp.status != 200:
                text = await resp.text()
                raise Exception(f"Tavily API error {resp.status}: {text}")
            data = await resp.json()
            results = []
            if data.get("answer"):
                results.append({"title": "AI Summary", "content": data["answer"], "url": ""})
            for r in data.get("results", []):
                results.append({
                    "title": r.get("title", ""),
                    "content": r.get("content", ""),
                    "url": r.get("url", ""),
                })
            return results

    async def search_serpapi(self, query: str, max_results: int = 5) -> List[Dict]:
        """Search using SerpAPI."""
        api_key = os.getenv("SERPAPI_API_KEY")
        if not api_key:
            raise ValueError("SERPAPI_API_KEY not set")

        session = await self._get_session()
        async with session.get(
            "https://serpapi.com/search",
            params={
                "api_key": api_key,
                "q": query,
                "num": max_results,
                "engine": "google",
            },
        ) as resp:
            if resp.status != 200:
                text = await resp.text()
                raise Exception(f"SerpAPI error {resp.status}: {text}")
            data = await resp.json()
            results = []
            for r in data.get("organic_results", [])[:max_results]:
                results.append({
                    "title": r.get("title", ""),
                    "content": r.get("snippet", ""),
                    "url": r.get("link", ""),
                })
            return results

    async def search(self, query: str, max_results: int = 5) -> List[Dict]:
        """
        Search the web with automatic fallback.
        Tavily → SerpAPI → empty results.
        """
        # Try Tavily first
        try:
            results = await self.search_tavily(query, max_results)
            logger.info(f"Tavily search returned {len(results)} results for: {query[:50]}")
            return results
        except Exception as e:
            logger.warning(f"Tavily search failed: {e}")

        # Try SerpAPI
        try:
            results = await self.search_serpapi(query, max_results)
            logger.info(f"SerpAPI search returned {len(results)} results for: {query[:50]}")
            return results
        except Exception as e:
            logger.warning(f"SerpAPI search failed: {e}")

        logger.error("All search providers failed")
        return []

    async def competitor_search(self, industry: str, market: str, country: str = "") -> List[Dict]:
        """Search for competitors in a specific industry and market."""
        country_part = f" {country}" if country and country != "Global" else ""
        query = f"top companies startups {industry} {market}{country_part} 2025 competitors market leaders"
        return await self.search(query, max_results=8)

    async def market_trends(self, market: str, country: str = "") -> List[Dict]:
        """Search for market trends and growth data."""
        country_part = f" {country}" if country and country != "Global" else ""
        query = f"{market}{country_part} market size growth trends 2025 2026 forecast analysis"
        return await self.search(query, max_results=5)


# Global singleton
search_service = SearchService()
