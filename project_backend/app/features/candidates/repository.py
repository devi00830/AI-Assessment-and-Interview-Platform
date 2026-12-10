from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.features.candidates.model import Candidate
from app.features.candidates.schemas import CandidateUpdate


class CandidateRepository:

    async def create(
        self,
        db: AsyncSession,
        full_name: str,
        email: str,
        phone: str | None,
        password_hash: str,
        resume_s3_key: str | None,
    ) -> Candidate:

        db_candidate = Candidate(
            full_name=full_name,
            email=email,
            phone=phone,
            password_hash=password_hash,
            resume_s3_key=resume_s3_key,
        )

        db.add(db_candidate)

        await db.commit()
        await db.refresh(db_candidate)

        return db_candidate

    async def get_by_id(
        self,
        db: AsyncSession,
        candidate_id: int,
    ) -> Candidate | None:

        result = await db.execute(
            select(Candidate).where(Candidate.id == candidate_id)
        )

        return result.scalar_one_or_none()

    async def get_by_email(
        self,
        db: AsyncSession,
        email: str,
    ) -> Candidate | None:

        result = await db.execute(
            select(Candidate).where(Candidate.email == email)
        )

        return result.scalar_one_or_none()

    async def get_by_phone(
        self,
        db: AsyncSession,
        phone: str,
    ) -> Candidate | None:

        result = await db.execute(
            select(Candidate).where(Candidate.phone == phone)
        )

        return result.scalar_one_or_none()

    async def get_all(
        self,
        db: AsyncSession,
    ) -> list[Candidate]:

        result = await db.execute(select(Candidate))

        return list(result.scalars().all())

    async def update(
        self,
        db: AsyncSession,
        candidate: Candidate,
        data: CandidateUpdate,
        resume_s3_key: str | None = None,
    ) -> Candidate:

        update_data = data.model_dump(exclude_unset=True)

        for key, value in update_data.items():
            setattr(candidate, key, value)

        if resume_s3_key is not None:
            candidate.resume_s3_key = resume_s3_key

        await db.commit()
        await db.refresh(candidate)

        return candidate

    async def delete(
        self,
        db: AsyncSession,
        candidate: Candidate,
    ) -> None:

        await db.delete(candidate)
        await db.commit()


candidate_repository = CandidateRepository()