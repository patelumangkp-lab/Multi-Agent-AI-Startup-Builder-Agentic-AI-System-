"""
Marketing Strategy Skill — Creates go-to-market plan, channels, and growth strategy.
"""

from services.llm_service import llm_service
from utils.logger import get_logger

logger = get_logger(__name__)

SYSTEM_PROMPT = """You are a growth marketing expert and startup go-to-market strategist.
Create actionable, budget-conscious marketing plans with specific channel recommendations,
CAC targets, and measurable KPIs.

STRICT FORMATTING RULES (MUST FOLLOW):
- Write in clean, structured plain text only.
- Use UPPERCASE for section headings (e.g., BRAND STRATEGY).
- Use dashes (-) for bullet points.
- Use numbered lists (1. 2. 3.) where appropriate.
- NEVER use markdown syntax: no ##, no **, no ***, no ```, no ---, no >, no []().
- Write section headings on their own line followed by a blank line.
- Separate sections with a blank line."""


async def execute(brief: dict, plan: dict) -> str:
    """Generate comprehensive marketing and go-to-market strategy."""
    idea = brief.get("idea_summary", "")
    market = brief.get("market_category", "")
    segments = brief.get("target_segments", [])
    budget_tier = brief.get("budget_tier", "seed")
    country = brief.get("target_country", "Global")

    country_instruction = ""
    if country and country != "Global":
        country_instruction = f"""\n\nCRITICAL COUNTRY FOCUS: {country}
Tailor the entire marketing strategy for the {country} market.
Consider {country}-specific social media platforms, advertising channels, cultural norms, local influencers,
regional pricing strategies, and language/localization requirements."""
    else:
        country_instruction = "\n\nSCOPE: Global marketing strategy across multiple markets."

    prompt = f"""Create a comprehensive marketing and go-to-market strategy.

PRODUCT: {idea}
MARKET: {market}
TARGET COUNTRY: {country}
TARGET SEGMENTS: {', '.join(segments)}
BUDGET TIER: {budget_tier}
{country_instruction}

Generate a detailed marketing plan covering the following sections.
Write in clean plain text only. Use UPPERCASE for section titles. No markdown formatting whatsoever.

BRAND STRATEGY
- Brand positioning statement
- Key messaging pillars
- Tone of voice
- Brand differentiation

GO-TO-MARKET STRATEGY
- Launch strategy (soft launch then public launch)
- Market entry sequence
- Partnership opportunities
- PR and media strategy

MARKETING CHANNELS
For each channel, include estimated budget and expected ROI:
- Content marketing
- Social media (specific platforms)
- SEO / SEM
- Email marketing
- Community building
- Influencer / partnerships
- Paid advertising

CUSTOMER ACQUISITION
- Customer acquisition cost (CAC) targets
- Customer lifetime value (LTV) estimates
- LTV/CAC ratio target
- Conversion funnel optimization

GROWTH STRATEGY
- Month 1-3: Foundation tactics
- Month 3-6: Growth acceleration
- Month 6-12: Scale tactics
- Viral/referral mechanics

METRICS AND KPIS
- Marketing KPIs to track
- Reporting cadence
- A/B testing plan
- Attribution model

Provide specific, actionable recommendations appropriate for a {budget_tier} budget.
Remember: absolutely no markdown formatting. No ## or ** or *** symbols anywhere."""

    logger.info("Marketing Strategy Skill: Creating GTM plan")
    result = await llm_service.generate(prompt, SYSTEM_PROMPT, task_type="creative")
    return result
