"""
SQLAlchemy ORM models for the AGI Startup Builder platform.
"""

from datetime import datetime
from sqlalchemy import Column, Integer, String, Text, Float, DateTime, ForeignKey, JSON, Boolean
from sqlalchemy.orm import relationship
from database.db import Base


class User(Base):
    """Stores user information."""
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, autoincrement=True)
    email = Column(String(255), unique=True, nullable=False, index=True)
    hashed_password = Column(String(255), nullable=False)
    name = Column(String(255), nullable=True)
    role = Column(String(50), default="user")
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    startups = relationship("Startup", back_populates="user")
    share_links = relationship("ShareLink", back_populates="creator")
    chat_messages = relationship("ChatMessage", back_populates="user", cascade="all, delete-orphan")


class ShareLink(Base):
    """Stores token-based share links for reports."""
    __tablename__ = "share_links"

    id = Column(Integer, primary_key=True, autoincrement=True)
    startup_id = Column(Integer, ForeignKey("startups.id"), nullable=False)
    created_by = Column(Integer, ForeignKey("users.id"), nullable=False)
    token = Column(String(255), unique=True, nullable=False, index=True)
    expires_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    startup = relationship("Startup")
    creator = relationship("User", back_populates="share_links")


class Startup(Base):
    """Stores startup ideas submitted by users."""
    __tablename__ = "startups"

    id = Column(Integer, primary_key=True, autoincrement=True)
    idea = Column(Text, nullable=False)
    market = Column(String(255), nullable=False)
    budget = Column(String(100), nullable=False)
    country = Column(String(100), nullable=True, default=None)  # Target country for analysis (None = Global)
    status = Column(String(50), default="pending")  # pending, processing, completed, failed
    tags = Column(JSON, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Tenancy (Phase 4)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    workspace_id = Column(Integer, nullable=True)

    # Relationships
    user = relationship("User", back_populates="startups")
    agent_outputs = relationship("AgentOutput", back_populates="startup", cascade="all, delete-orphan")
    report = relationship("Report", back_populates="startup", uselist=False, cascade="all, delete-orphan")

    def to_dict(self):
        return {
            "id": self.id,
            "idea": self.idea,
            "market": self.market,
            "budget": self.budget,
            "country": self.country or "Global",
            "status": self.status,
            "tags": self.tags,
            "user_id": self.user_id,
            "workspace_id": self.workspace_id,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


class AgentOutput(Base):
    """Stores individual agent outputs during the workflow."""
    __tablename__ = "agent_outputs"

    id = Column(Integer, primary_key=True, autoincrement=True)
    startup_id = Column(Integer, ForeignKey("startups.id"), nullable=False)
    agent_name = Column(String(100), nullable=False)
    output = Column(Text, nullable=True)
    status = Column(String(50), default="pending")  # pending, running, completed, failed
    timestamp = Column(DateTime, default=datetime.utcnow)

    startup = relationship("Startup", back_populates="agent_outputs")

    def to_dict(self):
        return {
            "id": self.id,
            "startup_id": self.startup_id,
            "agent_name": self.agent_name,
            "output": self.output,
            "status": self.status,
            "timestamp": self.timestamp.isoformat() if self.timestamp else None,
        }


class Report(Base):
    """Stores the aggregated final startup report."""
    __tablename__ = "reports"

    id = Column(Integer, primary_key=True, autoincrement=True)
    startup_id = Column(Integer, ForeignKey("startups.id"), nullable=False, unique=True)
    market_research = Column(Text, nullable=True)
    product_plan = Column(Text, nullable=True)
    tech_architecture = Column(Text, nullable=True)
    marketing_plan = Column(Text, nullable=True)
    finance_plan = Column(Text, nullable=True)
    legal_compliance = Column(Text, nullable=True)
    score = Column(Float, nullable=True)
    score_breakdown = Column(JSON, nullable=True)
    executive_summary = Column(Text, nullable=True)
    competitor_analysis = Column(Text, nullable=True)
    country = Column(String(100), nullable=True, default=None)  # Country context for this report
    created_at = Column(DateTime, default=datetime.utcnow)

    startup = relationship("Startup", back_populates="report")

    def to_dict(self):
        return {
            "id": self.id,
            "startup_id": self.startup_id,
            "market_research": self.market_research,
            "product_plan": self.product_plan,
            "tech_architecture": self.tech_architecture,
            "marketing_plan": self.marketing_plan,
            "finance_plan": self.finance_plan,
            "legal_compliance": self.legal_compliance,
            "score": self.score,
            "score_breakdown": self.score_breakdown,
            "executive_summary": self.executive_summary,
            "competitor_analysis": self.competitor_analysis,
            "country": self.country or "Global",
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


class ChatMessage(Base):
    """Stores chat messages between users and the AI advisor."""
    __tablename__ = "chat_messages"

    id = Column(Integer, primary_key=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    role = Column(String(20), nullable=False)  # 'user', 'assistant', 'system'
    content = Column(Text, nullable=False)
    metadata_ = Column("metadata", JSON, nullable=True)  # provider used, token count, etc.
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="chat_messages")

    def to_dict(self):
        return {
            "id": self.id,
            "user_id": self.user_id,
            "role": self.role,
            "content": self.content,
            "metadata": self.metadata_,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }
