"""
Financial Projection Skill — Revenue models, burn rate, and 3-year projections.
"""

from services.llm_service import llm_service
from utils.logger import get_logger

logger = get_logger(__name__)

SYSTEM_PROMPT = """You are a startup financial modeler and CFO advisor.
Create realistic, data-driven financial projections with clear assumptions.
Always err on the side of conservative estimates. Include specific numbers.

STRICT FORMATTING RULES (MUST FOLLOW):
- Write in clean, structured plain text only.
- Use UPPERCASE for section headings (e.g., REVENUE MODEL).
- Use dashes (-) for bullet points.
- Use numbered lists (1. 2. 3.) where appropriate.
- For tables, use simple aligned text columns separated by spaces or tabs.
- NEVER use markdown syntax: no ##, no **, no ***, no ```, no ---, no >, no [](), no |---|.
- Write section headings on their own line followed by a blank line.
- Separate sections with a blank line."""


async def execute(brief: dict, plan: dict) -> str:
    """Generate financial projections and funding strategy."""
    idea = brief.get("idea_summary", "")
    market = brief.get("market_category", "")
    budget_tier = brief.get("budget_tier", "seed")
    country = brief.get("target_country", "Global")
    budget_value = "50000"
    
    # Try to extract budget from brief
    if "budget" in str(brief):
        for key in ["budget", "budget_amount"]:
            if key in brief:
                budget_value = str(brief[key])
                break

    country_instruction = ""
    if country and country != "Global":
        country_instruction = f"""\n\nCRITICAL COUNTRY FOCUS: {country}
All financial projections must use {country}-specific data:
- Use local currency alongside USD equivalents
- Apply {country} tax rates and regulatory costs
- Use {country} labor market rates for team cost estimates
- Consider {country}-specific funding landscape and investor ecosystem"""
    else:
        country_instruction = "\n\nSCOPE: Global financial projections using USD."

    prompt = f"""Create comprehensive financial projections for this startup.

PRODUCT: {idea}
MARKET: {market}
TARGET COUNTRY: {country}
INITIAL BUDGET: ${budget_value}
STAGE: {budget_tier}
{country_instruction}

Generate detailed financial projections covering the following sections.
Write in clean plain text only. Use UPPERCASE for section titles. No markdown formatting whatsoever.

REVENUE MODEL
- Primary revenue streams
- Pricing strategy (with specific price points)
- Revenue model type (SaaS/marketplace/freemium/etc.)
- Average Revenue Per User (ARPU)

YEAR 1 PROJECTIONS (MONTHLY BREAKDOWN)
- Monthly Recurring Revenue (MRR) growth
- Customer acquisition targets
- Operating expenses breakdown
- Burn rate
- Runway calculation

3-YEAR FINANCIAL FORECAST
Present as a simple text table with columns:
Metric          Year 1      Year 2      Year 3
Revenue         $X          $X          $X
Customers       X           X           X
OpEx            $X          $X          $X
Net Income      $X          $X          $X
Team Size       X           X           X

UNIT ECONOMICS
- Customer Acquisition Cost (CAC)
- Customer Lifetime Value (LTV)
- LTV/CAC ratio
- Payback period
- Gross margin

FUNDING STRATEGY
- Current stage funding needs
- Next round timing and amount
- Use of funds breakdown
- Key milestones for next round
- Investor value proposition

KEY FINANCIAL RISKS
- Top 3 financial risks
- Mitigation strategies
- Break-even analysis
- Scenario planning (best/base/worst)

BUDGET ALLOCATION (INITIAL ${budget_value})
- Product development: X%
- Marketing: X%
- Operations: X%
- Reserve: X%

Use conservative assumptions. All numbers should be realistic for a {budget_tier} stage startup.
Remember: absolutely no markdown formatting. No ## or ** or *** or |---| symbols anywhere."""

    logger.info("Finance Projection Skill: Building financial model")
    result = await llm_service.generate(prompt, SYSTEM_PROMPT, task_type="analysis")
    return result
