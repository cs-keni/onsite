from typing import List, Optional

from sqlalchemy.orm import Session

from app.models import Problem, ProblemType
from app.schemas import ProblemCreate, ProblemRead


def _model_to_read(p: Problem) -> ProblemRead:
    return ProblemRead.model_validate(p)


class ProblemService:
    def list(
        self,
        db: Session,
        problem_type: Optional[str] = None,
        difficulty: Optional[str] = None,
    ) -> List[ProblemRead]:
        q = db.query(Problem)
        if problem_type:
            q = q.filter(Problem.type == ProblemType(problem_type))
        if difficulty:
            q = q.filter(Problem.difficulty == difficulty)
        return [_model_to_read(p) for p in q.order_by(Problem.id).all()]

    def get_by_id(self, db: Session, problem_id: int) -> Optional[ProblemRead]:
        p = db.query(Problem).filter(Problem.id == problem_id).first()
        return _model_to_read(p) if p else None

    def get_by_slug(self, db: Session, slug: str) -> Optional[ProblemRead]:
        p = db.query(Problem).filter(Problem.slug == slug).first()
        return _model_to_read(p) if p else None

    def create(self, db: Session, data: ProblemCreate) -> ProblemRead:
        problem = Problem(
            type=ProblemType(data.type),
            title=data.title,
            slug=data.slug,
            difficulty=data.difficulty,
            pattern=data.pattern,
            expected_minutes=data.expected_minutes,
            description=data.description,
            examples=data.examples,
            constraints=data.constraints,
            requirements=data.requirements,
            scope_constraints=data.scope_constraints,
        )
        db.add(problem)
        db.commit()
        db.refresh(problem)
        return _model_to_read(problem)


problem_service = ProblemService()
