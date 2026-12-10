from fastapi import (
    APIRouter,
    Depends,
    status,
)
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.features.auth.dependencies import get_current_user
from app.features.aptitude.schemas import (
    AbandonAssessmentRequest,
    AbandonAssessmentResponse,
    AssessmentHistoryResponse,
    AssessmentResultResponse,
    SaveAnswerRequest,
    SaveAnswerResponse,
    StartAssessmentResponse,
    SubmitAssessmentRequest,
)
from app.features.aptitude.service import aptitude_service
from app.features.candidates.model import Candidate


router = APIRouter(
    prefix="/aptitude",
    tags=["Aptitude"],
)


# ---------------------------------------
# Start Assessment
# ---------------------------------------
@router.post(
    "/start",
    response_model=StartAssessmentResponse,
    status_code=status.HTTP_201_CREATED,
)
async def start_assessment(
    current_user: Candidate = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):

    return await aptitude_service.start_assessment(
        db=db,
        candidate_id=current_user.id,
    )


# ---------------------------------------
# Save Answer
# ---------------------------------------
@router.put(
    "/answer",
    response_model=SaveAnswerResponse,
    status_code=status.HTTP_200_OK,
)
async def save_answer(
    data: SaveAnswerRequest,
    current_user: Candidate = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):

    return await aptitude_service.save_answer(
        db=db,
        candidate_id=current_user.id,
        assessment_id=data.assessment_id,
        question_id=data.question_id,
        selected_option=data.selected_option,
    )


# ---------------------------------------
# Submit Assessment
# ---------------------------------------
@router.post(
    "/submit",
    response_model=AssessmentResultResponse,
    status_code=status.HTTP_200_OK,
)
async def submit_assessment(
    data: SubmitAssessmentRequest,
    current_user: Candidate = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):

    return await aptitude_service.submit_assessment(
        db=db,
        candidate_id=current_user.id,
        assessment_id=data.assessment_id,
    )

# ---------------------------------------
# Assessment History
# ---------------------------------------
@router.get(
    "/history",
    response_model=AssessmentHistoryResponse,
    status_code=status.HTTP_200_OK,
)
async def get_history(
    current_user: Candidate = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):

    return await aptitude_service.get_history(
        db=db,
        candidate_id=current_user.id,
    )


@router.post(
    "/abandon",
    response_model=AbandonAssessmentResponse,
    status_code=status.HTTP_200_OK,
)
async def abandon_assessment(
    data: AbandonAssessmentRequest,
    current_user: Candidate = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):

    await aptitude_service.abandon_assessment(
        db=db,
        candidate_id=current_user.id,
        assessment_id=data.assessment_id,
    )

    return {"message": "Assessment abandoned successfully."}


@router.get(
    "/{assessment_id}",
    response_model=StartAssessmentResponse,
    status_code=status.HTTP_200_OK,
)
async def get_assessment(
    assessment_id: int,
    current_user: Candidate = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):

    return await aptitude_service.get_assessment(
        db=db,
        candidate_id=current_user.id,
        assessment_id=assessment_id,
    )
