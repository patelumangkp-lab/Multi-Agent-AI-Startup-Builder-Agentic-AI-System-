"""
Competitor Analysis Skill — Deep dive into top competitors, their pricing, strengths, and weaknesses.
"""

from services.llm_service import llm_service
from services.search_service import search_service
from utils.logger import get_logger

logger = get_logger(__name__)

SYSTEM_PROMPT = """You are a senior strategy consultant specializing in competitor analysis.
Provide a deep dive into the competitive landscape. Focus on actionable insights, competitor weaknesses,
and unique differentiation opportunities for the new startup.

STRICT FORMATTING RULES (MUST FOLLOW):
- Write in clean, structured plain text only.
- Use UPPERCASE for section headings (e.g., TOP 5 COMPETITORS).
- Use dashes (-) for bullet points.
- Use numbered lists (1. 2. 3.) where appropriate.
- NEVER use markdown syntax: no ##, no **, no ***, no ```, no ---, no >, no []().
- Write section headings on their own line followed by a blank line.
- Separate sections with a blank line."""

async def execute(brief: dict, plan: dict) -> str:
    """Run competitor analysis using search and LLM synthesis."""
    market = brief.get("market_category", "technology")
    idea = brief.get("idea_summary", "")
    country = brief.get("target_country", "Global")

    search_context = ""
    try:
        competitors = await search_service.competitor_search(market, idea, country=country)
        for item in competitors:
            search_context += f"- {item.get('title', '')}: {item.get('content', '')}\n"
    except Exception as e:
        logger.warning(f"Competitor search failed: {e}")
        search_context = "No real-time competitor data available."

    country_instruction = ""
    if country and country != "Global":
        country_instruction = f"""\n\nCRITICAL COUNTRY FOCUS: {country}
All competitor analysis must focus on companies operating in or targeting the {country} market.
Include {country}-specific pricing, market share, and local competitors."""
    else:
        country_instruction = "\n\nSCOPE: Global competitive landscape analysis."

    prompt = f"""Conduct a detailed Competitor Analysis for the following startup idea.

STARTUP: {idea}
MARKET: {market}
TARGET COUNTRY: {country}

WEB RESEARCH DATA:
{search_context[:3000]}
{country_instruction}

Please provide a detailed report covering the following sections.
Write in clean plain text only. Use UPPERCASE for section titles. No markdown formatting whatsoever.

TOP 5 COMPETITORS
For each competitor, provide:
- Company Profile: Brief description and target audience.
- Key Features: Core offerings they provide.
- Estimated Pricing Model: How they monetize.
- Strengths: What they do exceptionally well.
- Weaknesses/Gaps: Limitations or negative feedback points.

COMPETITIVE BENCHMARKING
- A summary of average market pricing.
- Standard feature baselines necessary to compete.
- Emerging vectors of differentiation (e.g., AI integration, UX, speed).

RISK HEATMAP
- Primary threats from incumbents.
- Barriers to entry for new competitors.

DIFFERENTIATION STRATEGY
- Strategic recommendations on how the new startup can position itself.
- Unique value propositions that exploit the gaps of current competitors.

Be highly specific and structured.
Remember: absolutely no markdown formatting. No ## or ** or *** symbols anywhere."""

    logger.info("Competitor Analysis Skill: Executing analysis")
    result = await llm_service.generate(prompt, SYSTEM_PROMPT, task_type="analysis")
    return result
