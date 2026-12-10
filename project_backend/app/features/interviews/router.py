from fastapi import APIRouter
from fastapi import Depends
from fastapi import status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.features.auth.dependencies import get_current_user
from app.features.candidates.model import Candidate
from app.features.interviews.schemas import (
    InterviewCreateRequest,
    InterviewResponse,
    NextQuestionResponse,
    SaveResponseResponse,
    SaveResponseRequest,
    InterviewFinishResponse,
    InterviewDetailResponse,
    InterviewSummaryResponse,   
)
from app.features.interviews.services.interview_service import (interview_service)


router = APIRouter(
    prefix="/interviews",
    tags=["Interviews"],
)


@router.post(
    "",
    response_model=InterviewResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_interview(
    data: InterviewCreateRequest,
    current_user: Candidate = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return await interview_service.create_interview(
        db=db,
        candidate=current_user,
        data=data,
    )

@router.post(
    "/{interview_id}/questions/next",
    response_model=NextQuestionResponse,
)
async def generate_next_question(
    interview_id: int,
    current_user: Candidate = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):

    return await interview_service.generate_next_question(
        db=db,
        candidate=current_user,
        interview_id=interview_id,
    )

@router.post(
    "/{interview_id}/responses",
    response_model=SaveResponseResponse,
    status_code=status.HTTP_201_CREATED,
)
async def save_response(
    interview_id: int,
    data: SaveResponseRequest,
    current_user: Candidate = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):

    return await interview_service.save_response(
        db=db,
        candidate=current_user,
        interview_id=interview_id,
        data=data,
    )

@router.patch(
    "/{interview_id}/finish",
    response_model=InterviewFinishResponse,
)
async def finish_interview(
    interview_id: int,
    current_user: Candidate = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):

    return await interview_service.finish_interview(
        db=db,
        candidate=current_user,
        interview_id=interview_id,
    )

@router.get(
    "/{interview_id}",
    response_model=InterviewDetailResponse,
)
async def get_interview_details(
    interview_id: int,
    current_user: Candidate = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):

    return await interview_service.get_interview_details(
        db=db,
        candidate=current_user,
        interview_id=interview_id,
    )

@router.get(
    "/candidates/me/interviews",
    response_model=list[InterviewSummaryResponse],
)
async def get_candidate_interviews(
    current_user: Candidate = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):

    return await interview_service.get_candidate_interviews(
        db=db,
        candidate=current_user,
    )