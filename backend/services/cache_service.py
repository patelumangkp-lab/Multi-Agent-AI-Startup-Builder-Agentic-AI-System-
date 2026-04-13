"""
Caching service with Redis (production) and in-memory fallback (local dev).
"""

import os
import json
from typing import Optional, Any
from utils.logger import get_logger

logger = get_logger(__name__)


class CacheService:
    """Key-value cache with Redis or in-memory backend."""

    def __init__(self):
        self._redis = None
        self._memory_cache: dict = {}
        self._initialized = False

    async def init(self):
        """Initialize Redis connection if available."""
        if self._initialized:
            return

        redis_url = os.getenv("REDIS_URL", "redis://localhost:6379")
        try:
            import redis.asyncio as aioredis
            self._redis = aioredis.from_url(redis_url, decode_responses=True)
            await self._redis.ping()
            logger.info("Connected to Redis cache")
        except Exception as e:
            logger.warning(f"Redis not available ({e}), using in-memory cache")
            self._redis = None
        
        self._initialized = True

    async def get(self, key: str) -> Optional[str]:
        """Get a value from cache."""
        await self.init()
        try:
            if self._redis:
                return await self._redis.get(key)
            return self._memory_cache.get(key)
        except Exception as e:
            logger.warning(f"Cache get error: {e}")
            return self._memory_cache.get(key)

    async def set(self, key: str, value: str, ttl: int = 3600):
        """Set a value in cache with optional TTL (seconds)."""
        await self.init()
        try:
            if self._redis:
                await self._redis.set(key, value, ex=ttl)
            else:
                self._memory_cache[key] = value
        except Exception as e:
            logger.warning(f"Cache set error: {e}")
            self._memory_cache[key] = value

    async def get_json(self, key: str) -> Optional[Any]:
        """Get and deserialize a JSON value from cache."""
        raw = await self.get(key)
        if raw:
            try:
                return json.loads(raw)
            except json.JSONDecodeError:
                return None
        return None

    async def set_json(self, key: str, value: Any, ttl: int = 3600):
        """Serialize and store a JSON value in cache."""
        await self.set(key, json.dumps(value, default=str), ttl)

    async def delete(self, key: str):
        """Delete a key from cache."""
        await self.init()
        try:
            if self._redis:
                await self._redis.delete(key)
            else:
                self._memory_cache.pop(key, None)
        except Exception as e:
            logger.warning(f"Cache delete error: {e}")

    async def close(self):
        """Close the Redis connection."""
        if self._redis:
            await self._redis.close()


# Global singleton
cache_service = CacheService()
