from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.features.auth.dependencies import get_current_user
from app.features.candidates.model import Candidate
from .schemas import (MessageResponse, SaveTechnicalAnswerRequest, StartTechnicalAssessmentRequest,
                      StartTechnicalAssessmentResponse, SubmitTechnicalAssessmentRequest,
                      TechnicalAssessmentHistoryResponse, TechnicalAssessmentResultResponse,
                      TechnicalAssessmentReviewResponse)
from .service import technical_service

router = APIRouter(prefix="/technical", tags=["Technical"])


@router.post("/start", response_model=StartTechnicalAssessmentResponse, status_code=status.HTTP_201_CREATED)
async def start_assessment(data: StartTechnicalAssessmentRequest, current_user: Candidate = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await technical_service.start_assessment(db, current_user.id, data.technology)


@router.put("/answer", response_model=MessageResponse)
async def save_answer(data: SaveTechnicalAnswerRequest, current_user: Candidate = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await technical_service.save_answer(db, current_user.id, data.assessment_id, data.question_id, data.selected_answer)


@router.post("/submit", response_model=TechnicalAssessmentResultResponse)
async def submit_assessment(data: SubmitTechnicalAssessmentRequest, current_user: Candidate = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await technical_service.submit_assessment(db, current_user.id, data.assessment_id)


@router.post("/abandon", response_model=MessageResponse)
async def abandon_assessment(data: SubmitTechnicalAssessmentRequest, current_user: Candidate = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    await technical_service.abandon_assessment(db, current_user.id, data.assessment_id)
    return {"message": "Assessment abandoned successfully."}


@router.get("/history", response_model=TechnicalAssessmentHistoryResponse)
async def get_history(current_user: Candidate = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await technical_service.get_history(db, current_user.id)


@router.get("/history/{assessment_id}", response_model=TechnicalAssessmentReviewResponse)
async def get_review(assessment_id: int, current_user: Candidate = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await technical_service.get_review(db, current_user.id, assessment_id)
