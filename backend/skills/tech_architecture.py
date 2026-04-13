"""
Tech Architecture Skill — Designs system architecture, tech stack, and infrastructure.
"""

from services.llm_service import llm_service
from utils.logger import get_logger

logger = get_logger(__name__)

SYSTEM_PROMPT = """You are a principal software architect with expertise in modern
cloud-native systems. Design practical, scalable architectures appropriate for the
startup stage. Focus on pragmatic choices, not over-engineering.

STRICT FORMATTING RULES (MUST FOLLOW):
- Write in clean, structured plain text only.
- Use UPPERCASE for section headings (e.g., RECOMMENDED TECH STACK).
- Use dashes (-) for bullet points.
- Use numbered lists (1. 2. 3.) where appropriate.
- NEVER use markdown syntax: no ##, no **, no ***, no ```, no ---, no >, no []().
- Write section headings on their own line followed by a blank line.
- Separate sections with a blank line."""


async def execute(brief: dict, plan: dict) -> str:
    """Generate technical architecture recommendations."""
    idea = brief.get("idea_summary", "")
    budget_tier = brief.get("budget_tier", "seed")
    segments = brief.get("target_segments", [])
    country = brief.get("target_country", "Global")

    country_instruction = ""
    if country and country != "Global":
        country_instruction = f"""\n\nCRITICAL COUNTRY FOCUS: {country}
Consider {country}-specific data hosting requirements, local cloud regions and providers,
data residency laws, and compliance regulations (e.g., GDPR for EU, IT Act for India, etc.).
Recommend infrastructure choices optimized for {country}."""
    else:
        country_instruction = "\n\nSCOPE: Global architecture suitable for worldwide deployment."

    prompt = f"""Design the technical architecture for this startup.

PRODUCT: {idea}
TARGET COUNTRY: {country}
BUDGET TIER: {budget_tier}
TARGET USERS: {', '.join(segments)}
{country_instruction}

Create a comprehensive technical architecture covering the following sections.
Write in clean plain text only. Use UPPERCASE for section titles. No markdown formatting whatsoever.

RECOMMENDED TECH STACK
- Frontend framework and why
- Backend language/framework and why
- Database (primary and caching)
- Cloud provider recommendation
- Key third-party services

SYSTEM ARCHITECTURE
- High-level architecture diagram (describe in text)
- Microservices vs monolith recommendation and rationale
- API design approach (REST/GraphQL)
- Authentication and authorization strategy

INFRASTRUCTURE
- Hosting and deployment strategy
- CI/CD pipeline
- Monitoring and logging
- Cost estimation (monthly)

DATA ARCHITECTURE
- Database schema (key entities)
- Data flow architecture
- Analytics and tracking
- Data privacy and compliance (GDPR, etc.)

SCALABILITY PLAN
- MVP scale (0-1K users)
- Growth scale (1K-100K users)
- Scale challenges and solutions

SECURITY
- Authentication method
- Data encryption approach
- Key security practices
- Compliance requirements

DEVELOPMENT TIMELINE
- Sprint 1-2: Foundation setup
- Sprint 3-4: Core features
- Sprint 5-6: MVP launch

Be pragmatic for a {budget_tier} stage startup. Don't over-engineer.
Remember: absolutely no markdown formatting. No ## or ** or *** symbols anywhere."""

    logger.info("Tech Architecture Skill: Designing system")
    result = await llm_service.generate(prompt, SYSTEM_PROMPT, task_type="analysis")
    return result
