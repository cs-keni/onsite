from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db import get_db
from app.schemas import (
    InterviewSessionCreate,
    InterviewSessionRead,
    InterviewAttemptCreate,
    InterviewAttemptRead,
    InterviewAttemptUpdate,
)
from app.services import interview_service

router = APIRouter()


@router.post("/sessions", response_model=InterviewSessionRead, status_code=201)
def start_session(data: InterviewSessionCreate, db: Session = Depends(get_db)):
    try:
        return interview_service.start_session(db, data)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.get("/sessions/{session_id}", response_model=InterviewSessionRead)
def get_session(session_id: int, db: Session = Depends(get_db)):
    session = interview_service.get_session(db, session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    return session


@router.get("/sessions/{session_id}/attempt", response_model=InterviewAttemptRead)
def get_or_create_attempt(session_id: int, db: Session = Depends(get_db)):
    return interview_service.get_or_create_attempt(db, session_id)


@router.patch("/sessions/{session_id}/attempt", response_model=InterviewAttemptRead)
def update_attempt(
    session_id: int, data: InterviewAttemptUpdate, db: Session = Depends(get_db)
):
    attempt = interview_service.update_attempt(db, session_id, data)
    if not attempt:
        raise HTTPException(status_code=404, detail="Attempt not found")
    return attempt
