from fastapi import APIRouter
from fastapi import Depends
from fastapi import status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db

from app.features.auth.dependencies import get_current_user

from app.features.candidates.model import Candidate

from app.features.analytics.schemas import (
    InterviewAnalyticsResponse,
    InterviewReportResponse,
    InterviewHistoryResponse,
)

from app.features.analytics.services.analytics_service import (
    analytics_service,
)


router = APIRouter(
    prefix="/interviews",
    tags=["Interview Analytics"],
)


@router.post(
    "/{interview_id}/analyze",
    response_model=InterviewAnalyticsResponse,
    status_code=status.HTTP_201_CREATED,
)
async def analyze_interview(
    interview_id: int,
    current_user: Candidate = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return await analytics_service.analyze_interview(
        db=db,
        candidate=current_user,
        interview_id=interview_id,
    )




@router.get(
    "/{interview_id}/report",
    response_model=InterviewReportResponse,
)
async def get_report(
    interview_id: int,
    current_user: Candidate = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return await analytics_service.get_report(
        db=db,
        candidate=current_user,
        interview_id=interview_id,
    )


@router.get(
    "/analytics/history",
    response_model=InterviewHistoryResponse,
)
async def get_interview_history(
    current_user: Candidate = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return await analytics_service.get_interview_history(
        db=db,
        candidate=current_user,
    )