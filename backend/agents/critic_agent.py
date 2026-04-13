"""
Critic Agent — Reviews all outputs, scores startup viability (0-100),
and provides actionable feedback.
"""

from services.llm_service import llm_service
from utils.logger import get_logger
import json

logger = get_logger(__name__)

SYSTEM_PROMPT = """You are the Critic Agent — a seasoned venture capitalist and startup advisor.
Your job is to critically evaluate a startup plan and provide a viability score (0-100).
Be specific, data-driven, and brutally honest. Output valid JSON only."""


async def critique_startup(brief: dict, skill_results: dict) -> dict:
    """
    Evaluate the complete startup plan and produce a viability score.
    
    Returns:
        dict with keys: score, score_breakdown, strengths, weaknesses,
        recommendations, investor_readiness, executive_summary
    """
    country = brief.get("target_country", "Global")
    country_note = ""
    if country and country != "Global":
        country_note = f"\n\nIMPORTANT: Evaluate this startup specifically for the {country} market. Consider {country}-specific market conditions, regulatory environment, competition, and growth potential in your scoring."

    prompt = f"""Critically evaluate this startup plan as a VC investor.

TARGET COUNTRY: {country}
{country_note}

STARTUP BRIEF:
{json.dumps(brief, indent=2, default=str)}

SKILL OUTPUTS:
- Market Research: {str(skill_results.get('market_research', 'N/A'))[:1500]}
- Product Plan: {str(skill_results.get('product_generator', 'N/A'))[:1500]}
- Tech Architecture: {str(skill_results.get('tech_architecture', 'N/A'))[:1500]}
- Marketing Strategy: {str(skill_results.get('marketing_strategy', 'N/A'))[:1500]}
- Financial Projection: {str(skill_results.get('finance_projection', 'N/A'))[:1500]}
- Legal & Compliance: {str(skill_results.get('legal_compliance', 'N/A'))[:1500]}

Return a JSON object:
{{
    "score": 75,
    "score_breakdown": {{
        "market_opportunity": 80,
        "product_viability": 70,
        "technical_feasibility": 85,
        "business_model": 65,
        "team_readiness": 70
    }},
    "strengths": ["strength1", "strength2", "strength3"],
    "weaknesses": ["weakness1", "weakness2", "weakness3"],
    "recommendations": ["rec1", "rec2", "rec3"],
    "investor_readiness": "ready|needs_work|not_ready",
    "executive_summary": "2-3 sentence executive summary of the startup potential"
}}

Return ONLY valid JSON."""

    logger.info("Critic Agent: Evaluating startup plan")
    response = await llm_service.generate(prompt, SYSTEM_PROMPT, task_type="analysis", is_json=True)

    try:
        cleaned = response.strip()
        if cleaned.startswith("```"):
            cleaned = cleaned.split("\n", 1)[1]
            cleaned = cleaned.rsplit("```", 1)[0]
        result = json.loads(cleaned)
        # Ensure score is numeric
        result["score"] = float(result.get("score", 65))
        return result
    except Exception as e:
        logger.warning(f"Critic parse error: {e}")
        return {
            "score": 65,
            "score_breakdown": {
                "market_opportunity": 70,
                "product_viability": 65,
                "technical_feasibility": 70,
                "business_model": 60,
                "team_readiness": 60,
                "legal_compliance_risk": 60,
            },
            "strengths": ["Addresses a real market need", "Clear value proposition", "Reasonable budget"],
            "weaknesses": ["Competitive market", "Needs stronger differentiation", "Execution risk"],
            "recommendations": [
                "Conduct customer discovery interviews",
                "Build MVP and validate with real users",
                "Develop a clearer go-to-market strategy",
            ],
            "investor_readiness": "needs_work",
            "executive_summary": "The startup shows promise but needs further validation and refinement before being investor-ready.",
        }
