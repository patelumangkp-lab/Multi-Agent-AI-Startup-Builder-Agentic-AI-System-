"""
Manager Agent — Orchestrates the startup analysis workflow.
Analyzes the initial idea and creates a structured brief for downstream agents.
"""

from services.llm_service import llm_service
from utils.logger import get_logger

logger = get_logger(__name__)

SYSTEM_PROMPT = """You are the Manager Agent of an elite AI startup incubator.
Your role is to analyze a startup idea and create a structured brief.
You must be thorough, strategic, and data-driven.
When a specific country is provided, focus your analysis on that country's market.
Output valid JSON only, no markdown formatting."""


async def analyze_idea(idea: str, market: str, budget: str, country: str = "Global") -> dict:
    """
    Analyze a startup idea and produce a structured brief.
    
    Returns:
        dict with keys: idea_summary, market_category, target_segments,
        key_challenges, opportunity_areas, budget_tier, priority_areas, target_country
    """
    country_instruction = ""
    if country and country != "Global":
        country_instruction = f"""\n\nIMPORTANT — COUNTRY FOCUS: {country}
All analysis must be specifically focused on the {country} market.
Consider {country}-specific regulations, consumer behavior, market size, competition, currency, and cultural factors.
The target_country in your output MUST be \"{country}\"."""
    else:
        country_instruction = """\n\nSCOPE: Global market analysis. Consider worldwide trends and opportunities.
The target_country in your output should be "Global"."""

    prompt = f"""Analyze this startup idea and create a structured brief.

STARTUP IDEA: {idea}
TARGET MARKET: {market}
BUDGET: ${budget}
TARGET COUNTRY: {country}

Return a JSON object with these keys:
{{
    "idea_summary": "One paragraph summary of the core value proposition",
    "market_category": "Primary market category",
    "target_country": "{country}",
    "target_segments": ["segment1", "segment2", "segment3"],
    "key_challenges": ["challenge1", "challenge2", "challenge3"],
    "opportunity_areas": ["opportunity1", "opportunity2"],
    "budget_tier": "bootstrap|seed|series_a",
    "priority_areas": ["area1", "area2", "area3"],
    "competitive_angle": "What makes this unique"
}}
{country_instruction}
Return ONLY valid JSON, no markdown code fences."""

    logger.info("Manager Agent: Analyzing startup idea")
    response = await llm_service.generate(prompt, SYSTEM_PROMPT, task_type="analysis", is_json=True)

    try:
        import json
        # Strip markdown fences if present
        cleaned = response.strip()
        if cleaned.startswith("```"):
            cleaned = cleaned.split("\n", 1)[1]
            cleaned = cleaned.rsplit("```", 1)[0]
        return json.loads(cleaned)
    except Exception as e:
        logger.warning(f"Failed to parse Manager Agent response as JSON: {e}")
        return {
            "idea_summary": response[:500],
            "market_category": market,
            "target_country": country,
            "target_segments": [market, "General consumers", "Enterprise"],
            "key_challenges": ["Market competition", "Customer acquisition", "Technology development"],
            "opportunity_areas": ["Market growth", "Innovation gap"],
            "budget_tier": "seed" if int(budget or 50000) > 25000 else "bootstrap",
            "priority_areas": ["Product development", "Market research", "Go-to-market"],
            "competitive_angle": "Novel approach to existing problem",
        }
