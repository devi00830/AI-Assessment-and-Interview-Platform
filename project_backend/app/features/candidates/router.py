from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.features.candidates.schemas import CandidateResponse
from app.features.candidates.service import candidate_service

router = APIRouter(
    prefix="/candidates",
    tags=["Candidates"],
)

@router.get(
    "/",
    response_model=list[CandidateResponse],
)
async def get_all_candidates(
    db: AsyncSession = Depends(get_db),
):
    return await candidate_service.get_all_candidates(db)



