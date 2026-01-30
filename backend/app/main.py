"""
Onsite API: technical interview simulation platform.
"""
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.db import init_db
from app.api.routes import api_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    yield
    # Shutdown: close pools, etc. if needed


app = FastAPI(
    title="Onsite",
    description="Technical interview simulation: algorithms, system design, timed sessions.",
    version="0.1.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix="/api")


@app.get("/health")
def health():
    return {"status": "ok"}
