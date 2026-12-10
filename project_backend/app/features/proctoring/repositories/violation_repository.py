from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.features.proctoring.models.violation import (
    Violation,
)


class ViolationRepository:

    async def create(
        self,
        db: AsyncSession,
        violation: Violation,
    ) -> Violation:

        db.add(violation)

        await db.flush()

        await db.refresh(violation)

        return violation

    async def get_by_proctoring_id(
        self,
        db: AsyncSession,
        proctoring_id: int,
    ) -> list[Violation]:

        result = await db.execute(
            select(Violation)
            .where(
                Violation.proctoring_id == proctoring_id,
            )
            .order_by(
                Violation.occurred_at,
            )
        )

        return list(result.scalars().all())


violation_repository = ViolationRepository()