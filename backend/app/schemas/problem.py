from datetime import datetime
from typing import Optional

from pydantic import BaseModel


class ProblemBase(BaseModel):
    type: str  # "algorithm" | "system_design"
    title: str
    slug: str
    difficulty: Optional[str] = None
    pattern: Optional[str] = None
    expected_minutes: Optional[int] = None
    description: Optional[str] = None
    examples: Optional[str] = None
    constraints: Optional[str] = None
    requirements: Optional[str] = None
    scope_constraints: Optional[str] = None


class ProblemCreate(ProblemBase):
    pass


class ProblemRead(ProblemBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
