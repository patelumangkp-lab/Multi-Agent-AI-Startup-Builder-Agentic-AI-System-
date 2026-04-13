"""
Product Generator Skill — Creates product vision, MVP features, and user stories.
"""

from services.llm_service import llm_service
from utils.logger import get_logger

logger = get_logger(__name__)

SYSTEM_PROMPT = """You are an elite product strategist and Silicon Valley product manager.
Create detailed, actionable product plans that balance vision with pragmatism.
Always think in terms of MVP → v1.0 → v2.0 progression.

STRICT FORMATTING RULES (MUST FOLLOW):
- Write in clean, structured plain text only.
- Use UPPERCASE for section headings (e.g., PRODUCT VISION).
- Use dashes (-) for bullet points.
- Use numbered lists (1. 2. 3.) where appropriate.
- NEVER use markdown syntax: no ##, no **, no ***, no ```, no ---, no >, no []().
- Write section headings on their own line followed by a blank line.
- Separate sections with a blank line."""


async def execute(brief: dict, plan: dict) -> str:
    """Generate comprehensive product plan with MVP features and roadmap."""
    idea = brief.get("idea_summary", "")
    segments = brief.get("target_segments", [])
    budget_tier = brief.get("budget_tier", "seed")
    challenges = brief.get("key_challenges", [])
    country = brief.get("target_country", "Global")

    country_instruction = ""
    if country and country != "Global":
        country_instruction = f"""\n\nCRITICAL COUNTRY FOCUS: {country}
Consider {country}-specific user preferences, language/localization needs, local payment methods,
and regional feature requirements. Adapt the product roadmap for the {country} market."""
    else:
        country_instruction = "\n\nSCOPE: Global product plan suitable for multiple markets."

    prompt = f"""Create a comprehensive product plan for this startup.

IDEA: {idea}
TARGET COUNTRY: {country}
TARGET SEGMENTS: {', '.join(segments)}
BUDGET TIER: {budget_tier}
KEY CHALLENGES: {', '.join(challenges)}
{country_instruction}

Generate a detailed product plan covering the following sections.
Write in clean plain text only. Use UPPERCASE for section titles. No markdown formatting whatsoever.

PRODUCT VISION
- Mission statement
- Long-term vision (3-5 year)
- Core value proposition
- Key differentiators

MVP DEFINITION (MONTH 1-3)
- Core features (prioritized list with descriptions)
- User stories for each feature
- Success metrics for MVP
- Technology constraints

VERSION 1.0 (MONTH 3-6)
- Enhanced features
- Integrations
- User experience improvements

VERSION 2.0 (MONTH 6-12)
- Advanced features
- Scale considerations
- Expansion features

USER EXPERIENCE
- Key user journeys
- Pain points addressed at each stage
- Onboarding flow

PRODUCT METRICS
- North Star metric
- Key Performance Indicators
- Feedback loops

Be specific and actionable. Include implementation difficulty (Easy/Medium/Hard) for each feature.
Remember: absolutely no markdown formatting. No ## or ** or *** symbols anywhere."""

    logger.info("Product Generator Skill: Creating product plan")
    result = await llm_service.generate(prompt, SYSTEM_PROMPT, task_type="creative")
    return result
