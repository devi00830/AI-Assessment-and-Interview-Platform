from fastapi import APIRouter
from fastapi import Depends
from fastapi import status

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db

from app.features.proctoring.schemas import (
    StartProctoringRequest,
    ProctoringResponse,
    ProctoringRiskAnalysisResponse,
    ViolationCreateRequest,
    ViolationResponse,
)

from app.features.proctoring.services.proctoring_service import (
    proctoring_service,
)


router = APIRouter(
    prefix="/proctoring",
    tags=["Proctoring"],
)


# --------------------------------------------------
# Start Proctoring
# --------------------------------------------------

@router.post(
    "",
    response_model=ProctoringResponse,
    status_code=status.HTTP_201_CREATED,
)
async def start_proctoring(
    data: StartProctoringRequest,
    db: AsyncSession = Depends(get_db),
):

    return await proctoring_service.start_proctoring(
        db=db,
        module_type=data.module_type,
        module_session_id=data.module_session_id,
    )


# --------------------------------------------------
# Get Interview Risk Analysis
# IMPORTANT:
# This specific route must appear before /{proctoring_id}
# --------------------------------------------------

@router.get(
    "/interview/{interview_id}/risk-analysis",
    response_model=ProctoringRiskAnalysisResponse,
)
async def get_interview_risk_analysis(
    interview_id: int,
    db: AsyncSession = Depends(get_db),
):

    return await proctoring_service.get_interview_risk_analysis(
        db=db,
        interview_id=interview_id,
    )


# --------------------------------------------------
# Record Violation
# --------------------------------------------------

@router.post(
    "/{proctoring_id}/violations",
    response_model=ProctoringResponse,
)
async def record_violation(
    proctoring_id: int,
    data: ViolationCreateRequest,
    db: AsyncSession = Depends(get_db),
):

    return await proctoring_service.record_violation(
        db=db,
        proctoring_id=proctoring_id,
        data=data,
    )


# --------------------------------------------------
# Get Proctoring Risk Analysis
# --------------------------------------------------

@router.get(
    "/{proctoring_id}/risk-analysis",
    response_model=ProctoringRiskAnalysisResponse,
)
async def get_risk_analysis(
    proctoring_id: int,
    db: AsyncSession = Depends(get_db),
):

    return await proctoring_service.get_risk_analysis(
        db=db,
        proctoring_id=proctoring_id,
    )


# --------------------------------------------------
# Get Violations
# --------------------------------------------------

@router.get(
    "/{proctoring_id}/violations",
    response_model=list[ViolationResponse],
)
async def get_violations(
    proctoring_id: int,
    db: AsyncSession = Depends(get_db),
):

    return await proctoring_service.get_violations(
        db=db,
        proctoring_id=proctoring_id,
    )


# --------------------------------------------------
# Finish Proctoring
# --------------------------------------------------

@router.patch(
    "/{proctoring_id}/finish",
    response_model=ProctoringResponse,
)
async def finish_proctoring(
    proctoring_id: int,
    db: AsyncSession = Depends(get_db),
):

    return await proctoring_service.finish_proctoring(
        db=db,
        proctoring_id=proctoring_id,
    )


# --------------------------------------------------
# Get Proctoring Session
# KEEP THIS GENERIC ROUTE LAST
# --------------------------------------------------

@router.get(
    "/{proctoring_id}",
    response_model=ProctoringResponse,
)
async def get_proctoring(
    proctoring_id: int,
    db: AsyncSession = Depends(get_db),
):

    return await proctoring_service.get_proctoring(
        db=db,
        proctoring_id=proctoring_id,
    )