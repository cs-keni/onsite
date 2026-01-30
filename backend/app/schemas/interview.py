from datetime import datetime
from typing import Optional

from pydantic import BaseModel


class InterviewSessionCreate(BaseModel):
    problem_id: int
    time_limit_minutes: Optional[int] = None


class InterviewSessionRead(BaseModel):
    id: int
    problem_id: int
    started_at: datetime
    ended_at: Optional[datetime] = None
    time_limit_minutes: Optional[int] = None

    class Config:
        from_attributes = True


class InterviewAttemptCreate(BaseModel):
    session_id: int
    approach: Optional[str] = None
    solution: Optional[str] = None
    complexity_analysis: Optional[str] = None
    edge_cases: Optional[str] = None


class InterviewAttemptUpdate(BaseModel):
    approach: Optional[str] = None
    solution: Optional[str] = None
    complexity_analysis: Optional[str] = None
    edge_cases: Optional[str] = None


class InterviewAttemptRead(BaseModel):
    id: int
    session_id: int
    approach: Optional[str] = None
    solution: Optional[str] = None
    complexity_analysis: Optional[str] = None
    edge_cases: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
