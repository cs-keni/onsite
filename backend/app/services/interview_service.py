from typing import Optional

from sqlalchemy.orm import Session

from app.models import InterviewSession, InterviewAttempt, Problem
from app.schemas import (
    InterviewSessionCreate,
    InterviewSessionRead,
    InterviewAttemptCreate,
    InterviewAttemptRead,
    InterviewAttemptUpdate,
)


def _session_to_read(s: InterviewSession) -> InterviewSessionRead:
    return InterviewSessionRead.model_validate(s)


def _attempt_to_read(a: InterviewAttempt) -> InterviewAttemptRead:
    return InterviewAttemptRead.model_validate(a)


class InterviewService:
    def start_session(
        self, db: Session, data: InterviewSessionCreate
    ) -> InterviewSessionRead:
        problem = db.query(Problem).filter(Problem.id == data.problem_id).first()
        if not problem:
            raise ValueError("Problem not found")
        time_limit = data.time_limit_minutes or problem.expected_minutes
        session = InterviewSession(
            problem_id=data.problem_id,
            time_limit_minutes=time_limit,
        )
        db.add(session)
        db.commit()
        db.refresh(session)
        return _session_to_read(session)

    def get_session(
        self, db: Session, session_id: int
    ) -> Optional[InterviewSessionRead]:
        s = db.query(InterviewSession).filter(InterviewSession.id == session_id).first()
        return _session_to_read(s) if s else None

    def get_session_with_problem(
        self, db: Session, session_id: int
    ) -> Optional[tuple[InterviewSessionRead, Problem]]:
        s = (
            db.query(InterviewSession)
            .filter(InterviewSession.id == session_id)
            .first()
        )
        if not s:
            return None
        return _session_to_read(s), s.problem

    def create_attempt(
        self, db: Session, data: InterviewAttemptCreate
    ) -> InterviewAttemptRead:
        attempt = InterviewAttempt(
            session_id=data.session_id,
            approach=data.approach,
            solution=data.solution,
            complexity_analysis=data.complexity_analysis,
            edge_cases=data.edge_cases,
        )
        db.add(attempt)
        db.commit()
        db.refresh(attempt)
        return _attempt_to_read(attempt)

    def get_or_create_attempt(
        self, db: Session, session_id: int
    ) -> InterviewAttemptRead:
        attempt = (
            db.query(InterviewAttempt)
            .filter(InterviewAttempt.session_id == session_id)
            .first()
        )
        if attempt:
            return _attempt_to_read(attempt)
        return self.create_attempt(
            db, InterviewAttemptCreate(session_id=session_id)
        )

    def update_attempt(
        self, db: Session, session_id: int, data: InterviewAttemptUpdate
    ) -> Optional[InterviewAttemptRead]:
        attempt = (
            db.query(InterviewAttempt)
            .filter(InterviewAttempt.session_id == session_id)
            .first()
        )
        if not attempt:
            return None
        if data.approach is not None:
            attempt.approach = data.approach
        if data.solution is not None:
            attempt.solution = data.solution
        if data.complexity_analysis is not None:
            attempt.complexity_analysis = data.complexity_analysis
        if data.edge_cases is not None:
            attempt.edge_cases = data.edge_cases
        db.commit()
        db.refresh(attempt)
        return _attempt_to_read(attempt)


interview_service = InterviewService()
