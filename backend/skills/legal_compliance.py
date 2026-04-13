"""
Legal & Compliance Skill — Analyzes regulatory, privacy, and intellectual property risks for startups.
"""

from services.llm_service import llm_service
from services.search_service import search_service
from utils.logger import get_logger

logger = get_logger(__name__)

SYSTEM_PROMPT = """You are a top-tier legal and regulatory compliance consultant for technology startups.
Your goal is to identify potential legal hurdles, data privacy issues, and compliance requirements.
Provide a structured, pragmatic, and actionable risk analysis.

STRICT FORMATTING RULES (MUST FOLLOW):
- Write in clean, structured plain text only.
- Use UPPERCASE for section headings (e.g., DATA PRIVACY AND SECURITY).
- Use dashes (-) for bullet points.
- Use numbered lists (1. 2. 3.) where appropriate.
- Mark severe risks with [HIGH RISK] prefix instead of bold text.
- NEVER use markdown syntax: no ##, no **, no ***, no ```, no ---, no >, no []().
- Write section headings on their own line followed by a blank line.
- Separate sections with a blank line."""


async def execute(brief: dict, plan: dict) -> str:
    """Run legal and compliance analysis."""
    market = brief.get("market_category", "technology")
    idea = brief.get("idea_summary", "")
    country = brief.get("target_country", "Global")

    # Gather potential web context for regulations
    search_context = ""
    try:
        # Search for recent regulations in the target market
        country_query = f" {country}" if country and country != "Global" else ""
        regs = await search_service.market_trends(f"{market} new regulations compliance laws{country_query}")
        for item in regs:
            search_context += f"- {item.get('title', '')}: {item.get('content', '')}\n"
    except Exception as e:
        logger.warning(f"Legal compliance search failed: {e}")
        search_context = "No specific recent regulatory search data available."

    country_instruction = ""
    if country and country != "Global":
        country_instruction = f"""\n\nCRITICAL COUNTRY FOCUS: {country}
Focus specifically on {country} laws, regulatory bodies, and compliance requirements.
Include {country}-specific data protection laws, business registration requirements,
tax obligations, and industry-specific regulations."""
    else:
        country_instruction = "\n\nSCOPE: Global legal analysis covering major jurisdictions (US, EU, etc.)."

    prompt = f"""Conduct a comprehensive legal and compliance risk analysis.

STARTUP IDEA: {idea}
INDUSTRY MARKET: {market}
TARGET COUNTRY: {country}

RECENT REGULATORY CONTEXT:
{search_context[:2000]}
{country_instruction}

Provide a detailed legal advisory report covering the following sections.
Write in clean plain text only. Use UPPERCASE for section titles. No markdown formatting whatsoever.

DATA PRIVACY AND SECURITY
- GDPR, CCPA, or regional data laws applicable
- Data storage and processing compliance requirements
- Cybersecurity minimum standards

INDUSTRY-SPECIFIC REGULATIONS
- HIPAA (Health), SEC (Finance), FAA (Drones), etc.
- Required licenses, permits, or certifications
- Pending legislative risks

INTELLECTUAL PROPERTY (IP) STRATEGY
- Patentability of the core technology
- Trademark strategy for the brand
- Open-source software licensing risks

CORPORATE AND EMPLOYMENT LAW
- Recommended corporate structure (e.g., C-Corp vs LLC)
- Contractor vs. Employee classification risks
- Equity distribution legal considerations

RISK MITIGATION ACTION PLAN
- Top 3 immediate legal priorities before launch
- Estimated legal budget for Year 1

Be objective. Mark critical risks with [HIGH RISK] prefix that could block the business model entirely.
Remember: absolutely no markdown formatting. No ## or ** or *** symbols anywhere."""

    logger.info("Legal Compliance Skill: Executing analysis")
    result = await llm_service.generate(prompt, SYSTEM_PROMPT, task_type="analysis")
    return result
