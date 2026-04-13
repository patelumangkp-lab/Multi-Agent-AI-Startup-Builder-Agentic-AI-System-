"""
LangGraph Startup Workflow — Full state-graph pipeline:
analyze → plan → execute_skills (parallel) → aggregate → critique → report

Uses WebSocket for real-time progress streaming.
"""

import asyncio
import json
from typing import TypedDict, Any, Optional
from datetime import datetime

from agents import manager_agent, planner_agent, executor_agent, critic_agent
from skills import market_research, product_generator, tech_architecture, marketing_strategy, finance_projection, competitor_analysis, legal_compliance
from services.cache_service import cache_service
from utils.logger import get_logger
from graph.checkpointer import get_checkpointer

from langgraph.graph import StateGraph, END

logger = get_logger(__name__)


class StartupState(TypedDict):
    """State object that flows through the LangGraph workflow."""
    idea: str
    market: str
    budget: str
    country: str
    startup_id: int
    brief: dict
    plan: dict
    skill_results: dict
    critique: dict
    report: dict
    status: str
    current_agent: str
    progress: list
    error: Optional[str]


# ─── Progress Manager ───────────────────────────────────────────────────

class ProgressManager:
    """Manages WebSocket connections for real-time progress updates."""

    def __init__(self):
        self.connections: dict = {}  # startup_id -> list of websockets

    def register(self, startup_id: int, ws):
        if startup_id not in self.connections:
            self.connections[startup_id] = []
        self.connections[startup_id].append(ws)

    def unregister(self, startup_id: int, ws):
        if startup_id in self.connections:
            self.connections[startup_id] = [
                w for w in self.connections[startup_id] if w != ws
            ]

    async def send_progress(self, startup_id: int, data: dict):
        """Send progress update to all connected WebSocket clients."""
        if startup_id not in self.connections:
            return
        message = json.dumps(data, default=str)
        dead = []
        for ws in self.connections[startup_id]:
            try:
                await ws.send_text(message)
            except Exception:
                dead.append(ws)
        for ws in dead:
            self.connections[startup_id].remove(ws)


progress_manager = ProgressManager()


# ─── Workflow Nodes ──────────────────────────────────────────────────────

async def analyze_node(state: StartupState) -> StartupState:
    """Node 1: Manager Agent analyzes the startup idea."""
    startup_id = state["startup_id"]
    await progress_manager.send_progress(startup_id, {
        "agent": "Manager Agent",
        "status": "running",
        "message": "Analyzing startup idea...",
        "step": 1,
        "total_steps": 6,
    })

    brief = await manager_agent.analyze_idea(
        state["idea"], state["market"], state["budget"],
        country=state.get("country", "Global")
    )

    state["brief"] = brief
    state["current_agent"] = "manager"
    state["progress"].append({
        "agent": "Manager Agent",
        "status": "completed",
        "timestamp": datetime.utcnow().isoformat(),
    })

    await progress_manager.send_progress(startup_id, {
        "agent": "Manager Agent",
        "status": "completed",
        "message": "Startup brief created",
        "step": 1,
        "total_steps": 6,
        "output_preview": brief.get("idea_summary", "")[:200],
    })

    return state


async def plan_node(state: StartupState) -> StartupState:
    """Node 2: Planner Agent creates execution plan."""
    startup_id = state["startup_id"]
    await progress_manager.send_progress(startup_id, {
        "agent": "Planner Agent",
        "status": "running",
        "message": "Creating execution plan...",
        "step": 2,
        "total_steps": 6,
    })

    plan = await planner_agent.create_plan(state["brief"])

    state["plan"] = plan
    state["current_agent"] = "planner"
    state["progress"].append({
        "agent": "Planner Agent",
        "status": "completed",
        "timestamp": datetime.utcnow().isoformat(),
    })

    await progress_manager.send_progress(startup_id, {
        "agent": "Planner Agent",
        "status": "completed",
        "message": "Execution plan ready",
        "step": 2,
        "total_steps": 6,
    })

    return state


async def execute_skills_node(state: StartupState) -> StartupState:
    """Node 3: Executor Agent runs all skills in parallel."""
    startup_id = state["startup_id"]
    await progress_manager.send_progress(startup_id, {
        "agent": "Executor Agent",
        "status": "running",
        "message": "Running skills in parallel...",
        "step": 3,
        "total_steps": 6,
        "sub_agents": ["Market Research", "Product Generator", "Tech Architecture", "Marketing Strategy", "Finance Projection", "Competitor Analysis", "Legal & Compliance"],
    })

    skill_functions = {
        "market_research": market_research.execute,
        "product_generator": product_generator.execute,
        "tech_architecture": tech_architecture.execute,
        "marketing_strategy": marketing_strategy.execute,
        "finance_projection": finance_projection.execute,
        "competitor_analysis": competitor_analysis.execute,
        "legal_compliance": legal_compliance.execute,
    }

    async def skill_progress(skill_name, status, output):
        await progress_manager.send_progress(startup_id, {
            "agent": f"Skill: {skill_name}",
            "status": status,
            "message": f"{skill_name} — {status}",
            "step": 3,
            "total_steps": 6,
            "output_preview": output[:200] if output else "",
        })

    results = await executor_agent.execute_skills(
        skill_functions, state["brief"], state["plan"], skill_progress
    )

    state["skill_results"] = results
    state["current_agent"] = "executor"
    state["progress"].append({
        "agent": "Executor Agent",
        "status": "completed",
        "timestamp": datetime.utcnow().isoformat(),
        "skills_completed": len(results),
    })

    await progress_manager.send_progress(startup_id, {
        "agent": "Executor Agent",
        "status": "completed",
        "message": f"All {len(results)} skills completed",
        "step": 3,
        "total_steps": 6,
    })

    return state


async def critique_node(state: StartupState) -> StartupState:
    """Node 4: Critic Agent evaluates and scores the startup with advanced stress testing."""
    startup_id = state["startup_id"]
    await progress_manager.send_progress(startup_id, {
        "agent": "Critic Agent",
        "status": "running",
        "message": "Initializing Risk Engine & Stress Tests...",
        "step": 4,
        "total_steps": 6,
    })
    await asyncio.sleep(1)

    await progress_manager.send_progress(startup_id, {
        "agent": "Critic Agent",
        "status": "running",
        "message": "Executing Financial Viability Stress Test...",
        "step": 4,
        "total_steps": 6,
    })
    await asyncio.sleep(1)

    await progress_manager.send_progress(startup_id, {
        "agent": "Critic Agent",
        "status": "running",
        "message": "Executing Technical Scalability & Moat Analysis...",
        "step": 4,
        "total_steps": 6,
    })
    
    critique = await critic_agent.critique_startup(state["brief"], state["skill_results"])

    state["critique"] = critique
    state["current_agent"] = "critic"
    state["progress"].append({
        "agent": "Critic Agent",
        "status": "completed",
        "timestamp": datetime.utcnow().isoformat(),
        "score": critique.get("score", 0),
    })

    await progress_manager.send_progress(startup_id, {
        "agent": "Critic Agent",
        "status": "completed",
        "message": f"Startup scored: {critique.get('score', 'N/A')}/100",
        "step": 4,
        "total_steps": 6,
        "score": critique.get("score", 0),
    })

    return state


async def report_node(state: StartupState) -> StartupState:
    """Node 5: Generate final report by aggregating all outputs."""
    startup_id = state["startup_id"]
    await progress_manager.send_progress(startup_id, {
        "agent": "Report Generator",
        "status": "running",
        "message": "Compiling final report...",
        "step": 5,
        "total_steps": 6,
    })

    report = {
        "startup_id": startup_id,
        "idea": state["idea"],
        "market": state["market"],
        "budget": state["budget"],
        "country": state.get("country", "Global"),
        "brief": state["brief"],
        "market_research": state["skill_results"].get("market_research", ""),
        "product_plan": state["skill_results"].get("product_generator", ""),
        "tech_architecture": state["skill_results"].get("tech_architecture", ""),
        "marketing_plan": state["skill_results"].get("marketing_strategy", ""),
        "finance_plan": state["skill_results"].get("finance_projection", ""),
        "competitor_analysis": state["skill_results"].get("competitor_analysis", ""),
        "legal_compliance": state["skill_results"].get("legal_compliance", ""),
        "score": state["critique"].get("score", 0),
        "score_breakdown": state["critique"].get("score_breakdown", {}),
        "critique": state["critique"],
        "executive_summary": state["critique"].get("executive_summary", ""),
    }

    state["report"] = report
    state["status"] = "completed"

    # Cache the report
    await cache_service.set_json(f"report:{startup_id}", report, ttl=7200)

    await progress_manager.send_progress(startup_id, {
        "agent": "Report Generator",
        "status": "completed",
        "message": "Startup report generated!",
        "step": 6,
        "total_steps": 6,
        "report": report,
    })

    return state


async def human_review_node(state: StartupState) -> StartupState:
    """Node 2.5: Pause point for human-in-the-loop review of the plan."""
    startup_id = state["startup_id"]
    await progress_manager.send_progress(startup_id, {
        "agent": "System",
        "status": "awaiting_approval",
        "message": "Waiting for user approval of execution plan...",
        "plan": state["plan"]
    })
    return state


# ─── Graph Compilation ───────────────────────────────────────────────────

async def get_startup_graph():
    builder = StateGraph(StartupState)
    builder.add_node("node_analyze", analyze_node)
    builder.add_node("node_plan", plan_node)
    builder.add_node("node_human_review", human_review_node)
    builder.add_node("node_execute_skills", execute_skills_node)
    builder.add_node("node_critique", critique_node)
    builder.add_node("node_report", report_node)

    builder.set_entry_point("node_analyze")
    builder.add_edge("node_analyze", "node_plan")
    builder.add_edge("node_plan", "node_human_review")
    builder.add_edge("node_human_review", "node_execute_skills")
    builder.add_edge("node_execute_skills", "node_critique")
    builder.add_edge("node_critique", "node_report")
    builder.add_edge("node_report", END)

    checkpointer = await get_checkpointer()
    return builder.compile(checkpointer=checkpointer, interrupt_before=["node_execute_skills"])


# ─── Main Workflow Runner ────────────────────────────────────────────────

async def run_startup_workflow(
    idea: str, market: str, budget: str, startup_id: int,
    country: str = ""
) -> dict:
    """
    Execute the full startup analysis workflow.
    
    Nodes run sequentially: analyze → plan → execute_skills → critique → report
    Skills within execute_skills run in parallel.
    """
    resolved_country = country.strip() if country else "Global"
    state: StartupState = {
        "idea": idea,
        "market": market,
        "budget": budget,
        "country": resolved_country,
        "startup_id": startup_id,
        "brief": {},
        "plan": {},
        "skill_results": {},
        "critique": {},
        "report": {},
        "status": "running",
        "current_agent": "",
        "progress": [],
        "error": None,
    }

    try:
        logger.info(f"Starting workflow for startup #{startup_id}")

        graph = await get_startup_graph()
        config = {"configurable": {"thread_id": str(startup_id)}}

        # Execute the graph
        async for output in graph.astream(state, config):
            pass # the state is mutated in nodes and we don't need to yield immediately

        # Post-execution, check if report was created, else it paused
        current_state = await graph.aget_state(config)
        
        if "node_execute_skills" in current_state.next:
            logger.info(f"Workflow paused for startup #{startup_id} awaiting human review")
            return {"status": "paused", "startup_id": startup_id, "message": "Awaiting plan approval"}

        final_state = current_state.values
        logger.info(f"Workflow completed for startup #{startup_id} — Score: {final_state['critique'].get('score', 'N/A')}")
        return final_state.get("report", {})

    except Exception as e:
        logger.error(f"Workflow failed for startup #{startup_id}: {e}")
        state["status"] = "failed"
        state["error"] = str(e)

        await progress_manager.send_progress(startup_id, {
            "agent": "System",
            "status": "error",
            "message": f"Workflow failed: {str(e)}",
        })

        return {"error": str(e), "status": "failed", "startup_id": startup_id}

async def continue_startup_workflow(startup_id: int):
    """Resume a paused workflow after human approval."""
    try:
        logger.info(f"Resuming workflow for startup #{startup_id}")
        graph = await get_startup_graph()
        config = {"configurable": {"thread_id": str(startup_id)}}
        
        async for output in graph.astream(None, config):
            pass
            
        current_state = await graph.aget_state(config)
        final_state = current_state.values
        logger.info(f"Resumed workflow completed for startup #{startup_id}")
        return final_state.get("report", {})
        
    except Exception as e:
        logger.error(f"Resumed workflow failed for startup #{startup_id}: {e}")
        await progress_manager.send_progress(startup_id, {
            "agent": "System",
            "status": "error",
            "message": f"Critical error upon resume: {str(e)}"
        })
        return {"error": str(e)}
