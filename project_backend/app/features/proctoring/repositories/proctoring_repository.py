from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.features.proctoring.models.enums import (
    ModuleType,
    ProctoringStatus,
)

from app.features.proctoring.models.proctoring import (
    Proctoring,
)


class ProctoringRepository:

    async def create(
        self,
        db: AsyncSession,
        proctoring: Proctoring,
    ) -> Proctoring:

        db.add(proctoring)

        await db.commit()

        await db.refresh(proctoring)

        return proctoring


    async def get_by_id(
        self,
        db: AsyncSession,
        proctoring_id: int,
    ) -> Proctoring | None:

        result = await db.execute(
            select(Proctoring).where(
                Proctoring.id == proctoring_id,
            )
        )

        return result.scalar_one_or_none()


    async def get_by_module_session(
        self,
        db: AsyncSession,
        module_type: ModuleType,
        module_session_id: int,
    ) -> Proctoring | None:

        result = await db.execute(
            select(Proctoring)
            .where(
                Proctoring.module_type == module_type,
                Proctoring.module_session_id
                == module_session_id,
            )
            .order_by(
                desc(Proctoring.id),
            )
            .limit(1)
        )

        return result.scalar_one_or_none()


    async def get_active_by_module_session(
        self,
        db: AsyncSession,
        module_type: ModuleType,
        module_session_id: int,
    ) -> Proctoring | None:

        result = await db.execute(
            select(Proctoring)
            .where(
                Proctoring.module_type == module_type,
                Proctoring.module_session_id
                == module_session_id,
                Proctoring.status
                == ProctoringStatus.ACTIVE,
            )
            .order_by(
                desc(Proctoring.id),
            )
            .limit(1)
        )

        return result.scalar_one_or_none()


    async def update(
        self,
        db: AsyncSession,
        proctoring: Proctoring,
    ) -> Proctoring:

        await db.commit()

        await db.refresh(proctoring)

        return proctoring


proctoring_repository = ProctoringRepository()