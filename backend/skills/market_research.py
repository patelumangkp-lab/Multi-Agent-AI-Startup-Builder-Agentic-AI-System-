"""
Market Research Skill — Analyzes market size, trends, competitors.
Uses web search + LLM for comprehensive market intelligence.
"""

import json
from services.llm_service import llm_service
from services.search_service import search_service
from utils.logger import get_logger

logger = get_logger(__name__)

SYSTEM_PROMPT = """You are a world-class market research analyst. Provide comprehensive, 
data-driven market analysis. Use specific numbers, percentages, and trends when available.

STRICT FORMATTING RULES (MUST FOLLOW):
- Write in clean, structured plain text only.
- Use UPPERCASE for section headings (e.g., MARKET OVERVIEW).
- Use dashes (-) for bullet points.
- Use numbered lists (1. 2. 3.) where appropriate.
- NEVER use markdown syntax: no ##, no **, no ***, no ```, no ---, no >, no []().
- Write section headings on their own line followed by a blank line.
- Separate sections with a blank line."""


async def execute(brief: dict, plan: dict) -> str:
    """Run market research analysis combining web search and LLM synthesis."""
    market = brief.get("market_category", "technology")
    idea = brief.get("idea_summary", "")
    segments = brief.get("target_segments", [])
    country = brief.get("target_country", "Global")

    # Gather web intelligence
    search_context = ""
    try:
        trends = await search_service.market_trends(market, country=country)
        competitors = await search_service.competitor_search(market, ", ".join(segments[:2]), country=country)

        for item in trends + competitors:
            search_context += f"- {item.get('title', '')}: {item.get('content', '')}\n"
    except Exception as e:
        logger.warning(f"Market search failed: {e}")
        search_context = "No real-time search data available."

    country_instruction = ""
    if country and country != "Global":
        country_instruction = f"""\n\nCRITICAL COUNTRY FOCUS: {country}
All market data, TAM/SAM/SOM estimates, trends, competitors, regulations, and entry strategies
MUST be specifically about the {country} market. Use {country}-specific data, currency, and sources."""
    else:
        country_instruction = "\n\nSCOPE: Global market analysis across all major regions."

    prompt = f"""Conduct a comprehensive market research analysis.

STARTUP: {idea}
MARKET: {market}
TARGET COUNTRY: {country}
TARGET SEGMENTS: {', '.join(segments)}

WEB RESEARCH DATA:
{search_context[:3000]}
{country_instruction}

Provide a detailed market research report covering the following sections.
Write in clean plain text only. Use UPPERCASE for section titles. No markdown formatting whatsoever.

MARKET OVERVIEW
- Total Addressable Market (TAM) with estimated size
- Serviceable Available Market (SAM)
- Serviceable Obtainable Market (SOM)

MARKET TRENDS
- Key industry trends
- Growth rate and projections
- Technology disruptions

COMPETITIVE LANDSCAPE
- Top 5 competitors with brief analysis
- Market positioning map
- Competitive advantages and gaps

TARGET CUSTOMER ANALYSIS
- Primary customer segments
- Customer pain points
- Willingness to pay

MARKET ENTRY STRATEGY
- Recommended entry approach
- Key partnerships needed
- Regulatory considerations

Use specific numbers and data points where possible. Be realistic and data-driven.
Remember: absolutely no markdown formatting. No ## or ** or *** symbols anywhere."""

    logger.info("Market Research Skill: Executing analysis")
    result = await llm_service.generate(prompt, SYSTEM_PROMPT, task_type="analysis")
    return result
