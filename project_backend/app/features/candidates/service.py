from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.features.candidates.model import Candidate
from app.features.candidates.repository import candidate_repository
from app.features.candidates.schemas import CandidateUpdate


class CandidateService:

    async def get_candidate(
        self,
        db: AsyncSession,
        candidate_id: int,
    ) -> Candidate:

        candidate = await candidate_repository.get_by_id(
            db,
            candidate_id,
        )

        if not candidate:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Candidate not found",
            )

        return candidate

    async def get_all_candidates(
        self,
        db: AsyncSession,
    ) -> list[Candidate]:

        return await candidate_repository.get_all(db)

    async def update_candidate(
        self,
        db: AsyncSession,
        candidate_id: int,
        data: CandidateUpdate,
    ) -> Candidate:

        candidate = await self.get_candidate(
            db,
            candidate_id,
        )

        return await candidate_repository.update(
            db,
            candidate,
            data,
        )


candidate_service = CandidateService()