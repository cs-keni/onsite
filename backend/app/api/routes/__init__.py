from fastapi import APIRouter

from .problems import router as problems_router
from .interviews import router as interviews_router

api_router = APIRouter()
api_router.include_router(problems_router, prefix="/problems", tags=["problems"])
api_router.include_router(interviews_router, prefix="/interviews", tags=["interviews"])
