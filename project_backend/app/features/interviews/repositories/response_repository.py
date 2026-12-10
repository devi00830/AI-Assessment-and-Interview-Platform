from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.features.interviews.models.interview_response import (
    InterviewResponse,
)
from app.features.interviews.models.interview_question import (
    InterviewQuestion,
)


class ResponseRepository:

    async def create_response(
        self,
        db: AsyncSession,
        response: InterviewResponse,
    ) -> InterviewResponse:

        db.add(response)

        await db.commit()

        await db.refresh(response)

        return response

    async def get_response_by_question(
        self,
        db: AsyncSession,
        question_id: int,
    ) -> InterviewResponse | None:

        result = await db.execute(
            select(InterviewResponse).where(
                InterviewResponse.interview_question_id == question_id,
            )
        )

        return result.scalar_one_or_none()

    async def get_responses_by_interview(
        self,
        db: AsyncSession,
        interview_id: int,
    ) -> list[InterviewResponse]:

        result = await db.execute(
            select(InterviewResponse)
            .join(
                InterviewQuestion,
                InterviewQuestion.id == InterviewResponse.interview_question_id,
            )
            .where(
                InterviewQuestion.interview_id == interview_id,
            )
            .order_by(
                InterviewQuestion.question_number,
            )
        )

        return list(result.scalars().all())


response_repository = ResponseRepository()
