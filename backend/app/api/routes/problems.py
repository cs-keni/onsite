from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db import get_db
from app.schemas import ProblemCreate, ProblemRead
from app.services import problem_service

router = APIRouter()


@router.get("/", response_model=List[ProblemRead])
def list_problems(
    type: Optional[str] = None,
    difficulty: Optional[str] = None,
    db: Session = Depends(get_db),
):
    return problem_service.list(db, problem_type=type, difficulty=difficulty)


@router.get("/{problem_id}", response_model=ProblemRead)
def get_problem(problem_id: int, db: Session = Depends(get_db)):
    problem = problem_service.get_by_id(db, problem_id)
    if not problem:
        raise HTTPException(status_code=404, detail="Problem not found")
    return problem


@router.post("/", response_model=ProblemRead, status_code=201)
def create_problem(data: ProblemCreate, db: Session = Depends(get_db)):
    existing = problem_service.get_by_slug(db, data.slug)
    if existing:
        raise HTTPException(status_code=400, detail="Problem with this slug already exists")
    return problem_service.create(db, data)
