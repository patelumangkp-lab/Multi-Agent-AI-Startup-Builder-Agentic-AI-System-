"""
Planner Agent — Creates an execution plan for the startup analysis.
Routes to specific skills based on the startup brief.
"""

from services.llm_service import llm_service
from utils.logger import get_logger

logger = get_logger(__name__)

SYSTEM_PROMPT = """You are the Planner Agent. Your job is to create a detailed
execution plan that routes the startup analysis to the right skills.
Output valid JSON only, no markdown formatting."""


async def create_plan(brief: dict) -> dict:
    """
    Create an execution plan based on the Manager's brief.
    
    Returns:
        dict with keys: execution_plan, skill_assignments, dependencies, estimated_time
    """
    country = brief.get("target_country", "Global")
    country_note = ""
    if country and country != "Global":
        country_note = f"\n\nIMPORTANT: All skills must focus their analysis on the {country} market specifically. Include country-specific focus areas in each step."

    prompt = f"""Based on this startup brief, create an execution plan.

BRIEF:
{brief}

TARGET COUNTRY: {country}
{country_note}

Return a JSON object:
{{
    "execution_plan": [
        {{"step": 1, "skill": "market_research", "focus": "specific focus area"}},
        {{"step": 2, "skill": "product_generator", "focus": "specific focus area"}},
        {{"step": 3, "skill": "tech_architecture", "focus": "specific focus area"}},
        {{"step": 4, "skill": "marketing_strategy", "focus": "specific focus area"}},
        {{"step": 5, "skill": "finance_projection", "focus": "specific focus area"}}
    ],
    "parallel_groups": [
        ["market_research", "tech_architecture"],
        ["product_generator", "marketing_strategy"],
        ["finance_projection"]
    ],
    "key_questions": ["question1", "question2", "question3"],
    "risk_factors": ["risk1", "risk2"]
}}

Return ONLY valid JSON."""

    logger.info("Planner Agent: Creating execution plan")
    response = await llm_service.generate(prompt, SYSTEM_PROMPT, task_type="planning", is_json=True)

    try:
        import json
        cleaned = response.strip()
        if cleaned.startswith("```"):
            cleaned = cleaned.split("\n", 1)[1]
            cleaned = cleaned.rsplit("```", 1)[0]
        return json.loads(cleaned)
    except Exception as e:
        logger.warning(f"Planner parse error: {e}")
        return {
            "execution_plan": [
                {"step": 1, "skill": "market_research", "focus": brief.get("market_category", "general")},
                {"step": 2, "skill": "product_generator", "focus": brief.get("idea_summary", "")[:100]},
                {"step": 3, "skill": "tech_architecture", "focus": "scalable MVP"},
                {"step": 4, "skill": "marketing_strategy", "focus": brief.get("target_segments", ["general"])[0]},
                {"step": 5, "skill": "finance_projection", "focus": brief.get("budget_tier", "seed")},
            ],
            "parallel_groups": [
                ["market_research", "tech_architecture"],
                ["product_generator", "marketing_strategy"],
                ["finance_projection"],
            ],
            "key_questions": [
                "What is the total addressable market?",
                "What are the key technical risks?",
                "What is the path to profitability?",
            ],
            "risk_factors": ["Market competition", "Technical complexity", "Funding risk"],
        }
