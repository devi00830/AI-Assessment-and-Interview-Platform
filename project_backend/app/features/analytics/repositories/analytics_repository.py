from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.features.analytics.models.interview_analytics import (
    InterviewAnalytics,
)


class AnalyticsRepository:

    async def create(
        self,
        db: AsyncSession,
        analytics: InterviewAnalytics,
    ) -> InterviewAnalytics:

        db.add(analytics)

        await db.commit()

        await db.refresh(analytics)

        return analytics

    async def get_by_interview_id(
        self,
        db: AsyncSession,
        interview_id: int,
    ) -> InterviewAnalytics | None:

        result = await db.execute(
            select(InterviewAnalytics).where(
                InterviewAnalytics.interview_id == interview_id,
            )
        )

        return result.scalar_one_or_none()

    async def update(
        self,
        db: AsyncSession,
        analytics: InterviewAnalytics,
    ) -> InterviewAnalytics:

        await db.commit()

        await db.refresh(analytics)

        return analytics


analytics_repository = AnalyticsRepository()