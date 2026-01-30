"""
Problem models: algorithmic and system design. Schema is PostgreSQL-ready.
"""
from datetime import datetime
from enum import Enum as PyEnum
from sqlalchemy import Column, Integer, String, Text, DateTime, Enum, ForeignKey
from sqlalchemy.orm import relationship

from app.db.base import Base


class ProblemType(str, PyEnum):
    ALGORITHM = "algorithm"
    SYSTEM_DESIGN = "system_design"


class Problem(Base):
    __tablename__ = "problems"

    id = Column(Integer, primary_key=True, index=True)
    type = Column(Enum(ProblemType), nullable=False, index=True)
    title = Column(String(256), nullable=False)
    slug = Column(String(256), unique=True, nullable=False, index=True)

    # Algorithm-specific
    difficulty = Column(String(32), nullable=True)  # easy, medium, hard
    pattern = Column(String(64), nullable=True)  # e.g. sliding_window, dfs, dp
    expected_minutes = Column(Integer, nullable=True)  # suggested interview time
    description = Column(Text, nullable=True)
    examples = Column(Text, nullable=True)  # JSON string for now; can use JSON type in PostgreSQL
    constraints = Column(Text, nullable=True)

    # System design-specific
    requirements = Column(Text, nullable=True)
    scope_constraints = Column(Text, nullable=True)  # junior/new-grad scope notes

    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    sessions = relationship("InterviewSession", back_populates="problem")


class InterviewSession(Base):
    __tablename__ = "interview_sessions"

    id = Column(Integer, primary_key=True, index=True)
    problem_id = Column(Integer, ForeignKey("problems.id"), nullable=False, index=True)
    # TODO: user_id when auth is implemented
    # user_id = Column(Integer, ForeignKey("users.id"), nullable=True)

    started_at = Column(DateTime, default=datetime.utcnow)
    ended_at = Column(DateTime, nullable=True)
    time_limit_minutes = Column(Integer, nullable=True)

    problem = relationship("Problem", back_populates="sessions")
    attempt = relationship("InterviewAttempt", back_populates="session", uselist=False)


class InterviewAttempt(Base):
    """
    User's written response during an interview: approach, solution, complexity, edge cases.
    """
    __tablename__ = "interview_attempts"

    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(Integer, ForeignKey("interview_sessions.id"), nullable=False, index=True, unique=True)

    approach = Column(Text, nullable=True)
    solution = Column(Text, nullable=True)
    complexity_analysis = Column(Text, nullable=True)
    edge_cases = Column(Text, nullable=True)

    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    session = relationship("InterviewSession", back_populates="attempt")
