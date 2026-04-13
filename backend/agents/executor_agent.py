"""
Executor Agent — Runs skills in parallel and manages results.
"""

import asyncio
from typing import Dict, Callable, Any
from utils.logger import get_logger

logger = get_logger(__name__)


async def execute_skills(
    skill_functions: Dict[str, Callable],
    brief: dict,
    plan: dict,
    progress_callback: Callable = None,
) -> Dict[str, Any]:
    """
    Execute multiple skills in parallel.
    
    Args:
        skill_functions: Dict mapping skill names to async callables
        brief: The startup brief from Manager Agent
        plan: The execution plan from Planner Agent
        progress_callback: Optional async callback(skill_name, status, output)
    
    Returns:
        Dict mapping skill names to their outputs
    """
    results = {}
    
    async def run_skill(name: str, func: Callable):
        try:
            if progress_callback:
                await progress_callback(name, "running", "")
            
            logger.info(f"Executor: Starting skill '{name}'")
            result = await func(brief, plan)
            results[name] = result
            
            if progress_callback:
                await progress_callback(name, "completed", result[:200] if isinstance(result, str) else str(result)[:200])
            
            logger.info(f"Executor: Skill '{name}' completed")
        except Exception as e:
            logger.error(f"Executor: Skill '{name}' failed: {e}")
            results[name] = f"Error: {str(e)}"
            if progress_callback:
                await progress_callback(name, "failed", str(e))

    # Run all skills concurrently
    tasks = [run_skill(name, func) for name, func in skill_functions.items()]
    await asyncio.gather(*tasks, return_exceptions=True)

    logger.info(f"Executor: All skills completed. {len(results)} results collected.")
    return results
