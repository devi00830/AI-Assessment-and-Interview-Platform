from unittest import result

from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.features.interviews.models.interview_question import (
    InterviewQuestion,
)


class QuestionRepository:

    async def create_question(
        self,
        db: AsyncSession,
        question: InterviewQuestion,
    ) -> InterviewQuestion:

        db.add(question)

        await db.commit()

        await db.refresh(question)

        return question

    async def get_questions(
        self,
        db: AsyncSession,
        interview_id: int,
    ) -> list[InterviewQuestion]:

        result = await db.execute(
            select(InterviewQuestion)
            .where(
                InterviewQuestion.interview_id == interview_id,
            )
            .order_by(
                InterviewQuestion.question_number,
            )
        )

        return list(result.scalars().all())

    async def get_last_question(
        self,
        db: AsyncSession,
        interview_id: int,
    ) -> InterviewQuestion | None:

        result = await db.execute(
            select(InterviewQuestion)
            .where(
                InterviewQuestion.interview_id == interview_id,
            )
            .order_by(
                desc(InterviewQuestion.question_number),
            )
            .limit(1)
        )

        return result.scalar_one_or_none()

    async def get_question_count(
        self,
        db: AsyncSession,
        interview_id: int,
    ) -> int:

        result = await db.execute(
            select(InterviewQuestion).where(
                InterviewQuestion.interview_id == interview_id,
            )
        )

        return len(result.scalars().all())

    async def get_question_by_number(
        self,
        db: AsyncSession,
        interview_id: int,
        question_number: int,
    ) -> InterviewQuestion | None:

        result = await db.execute(
            select(InterviewQuestion).where(
                InterviewQuestion.interview_id == interview_id,
                InterviewQuestion.question_number == question_number,
            )
        )

        return result.scalar_one_or_none()

    async def get_question_by_id(
        self,
        db: AsyncSession,
        question_id: int,
    ) -> InterviewQuestion | None:

        result = await db.execute(
            select(InterviewQuestion).where(
                InterviewQuestion.id == question_id,
            )
        )

        return result.scalar_one_or_none()  


question_repository = QuestionRepository()
