from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from app.core.database import AsyncSessionLocal, engine

from app.features.auth.router import router as auth_router
from app.features.candidates.router import router as candidate_router

from app.features.aptitude.router import router as aptitude_router
from app.features.aptitude.service import aptitude_service

from app.features.technical.router import router as technical_router
from app.features.technical.service import technical_service

from app.features.interviews.router import router as interview_router
from app.features.video.router import router as recording_router
from app.features.analytics.router import router as analytics_router

from app.features.proctoring.router import router as proctoring_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    async with engine.begin() as conn:
        await conn.execute(text("SELECT 1"))
        print("✅ PostgreSQL Connected Successfully!")

    yield


app = FastAPI(
    title="AI Assessment & Interview Platform",
    version="1.0.0",
    lifespan=lifespan,
)




app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)




app.include_router(auth_router)
app.include_router(candidate_router)

app.include_router(aptitude_router)
app.include_router(technical_router)

app.include_router(interview_router)
app.include_router(recording_router)
app.include_router(analytics_router)
app.include_router(proctoring_router)


@app.get("/")
async def home():
    return {
        "message": "Backend is running!"
    }