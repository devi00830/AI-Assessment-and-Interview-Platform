from unittest import result

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.features.interviews.models.interview import (
    Interview,
    InterviewStatus,
)


class InterviewRepository:

    async def create(
        self,
        db: AsyncSession,
        interview: Interview,
    ) -> Interview:

        db.add(interview)

        await db.commit()

        await db.refresh(interview)

        return interview

    async def get_active_interview(
        self,
        db: AsyncSession,
        candidate_id: int,
    ) -> Interview | None:

        result = await db.execute(
            select(Interview).where(
                Interview.candidate_id == candidate_id,
                Interview.status == InterviewStatus.IN_PROGRESS,
            )
        )

        return result.scalar_one_or_none()

    async def get_candidate_interviews(
        self,
        db: AsyncSession,
        candidate_id: int,
    ) -> list[Interview]:

        result = await db.execute(
            select(Interview).where(
                Interview.candidate_id == candidate_id,
            )
        )

        return list(result.scalars().all())

    async def update(
        self,
        db: AsyncSession,
        interview: Interview,
    ) -> Interview:

        await db.commit()

        await db.refresh(interview)

        return interview

    async def get_by_id(
        self,
        db: AsyncSession,
        interview_id: int,
    ) -> Interview | None:

        result = await db.execute(
            select(Interview).where(
                Interview.id == interview_id,
            )
        )

        return result.scalar_one_or_none()
    
interview_repository = InterviewRepository()
