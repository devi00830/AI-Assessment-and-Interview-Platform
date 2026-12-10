from datetime import datetime, timezone

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import joinedload

from app.features.aptitude.model import (
    Assessment,
    AssessmentAptitudeQuestion,
    AssessmentStatus,
    AssessmentType,
    AptitudeCategory,
    AptitudeQuestion,
)


class AptitudeRepository:

    async def create_assessment(
        self,
        db: AsyncSession,
        candidate_id: int,
    ) -> Assessment:

        assessment = Assessment(
            candidate_id=candidate_id,
            assessment_type=AssessmentType.APTITUDE,
            status=AssessmentStatus.IN_PROGRESS,
            duration_seconds=1800,
            started_at=datetime.now(timezone.utc),
        )

        db.add(assessment)

        await db.commit()
        await db.refresh(assessment)

        return assessment

    async def get_assessment(
        self,
        db: AsyncSession,
        assessment_id: int,
    ) -> Assessment | None:

        result = await db.execute(
            select(Assessment).where(
                Assessment.id == assessment_id
            )
        )

        return result.scalar_one_or_none()

    async def get_random_questions_by_category(
        self,
        db: AsyncSession,
        category: AptitudeCategory,
        limit: int,
    ) -> list[AptitudeQuestion]:

        result = await db.execute(
            select(AptitudeQuestion)
            .where(
                AptitudeQuestion.category == category
            )
            .order_by(func.random())
            .limit(limit)
        )

        return list(result.scalars().all())

    async def assign_questions(
        self,
        db: AsyncSession,
        assessment_id: int,
        questions: list[AptitudeQuestion],
    ) -> None:

        for index, question in enumerate(
            questions,
            start=1,
        ):

            assignment = AssessmentAptitudeQuestion(
                assessment_id=assessment_id,
                question_id=question.id,
                display_order=index,
            )

            db.add(assignment)

        await db.commit()

    async def get_assessment_questions(
        self,
        db: AsyncSession,
        assessment_id: int,
    ) -> list[AssessmentAptitudeQuestion]:

        result = await db.execute(
            select(AssessmentAptitudeQuestion)
            .options(
                joinedload(
                    AssessmentAptitudeQuestion.question
                )
            )
            .where(
                AssessmentAptitudeQuestion.assessment_id
                == assessment_id
            )
            .order_by(
                AssessmentAptitudeQuestion.display_order
            )
        )

        return list(result.scalars().all())

    async def save_answer(
        self,
        db: AsyncSession,
        assessment_id: int,
        question_id: int,
        selected_option: str,
    ) -> AssessmentAptitudeQuestion | None:

        result = await db.execute(
            select(AssessmentAptitudeQuestion).where(
                AssessmentAptitudeQuestion.assessment_id == assessment_id,
                AssessmentAptitudeQuestion.question_id == question_id,
            )
        )

        assessment_question = result.scalar_one_or_none()

        if assessment_question is None:
            return None

        assessment_question.selected_option = selected_option

        await db.commit()
        await db.refresh(assessment_question)

        return assessment_question

    async def update_score(
        self,
        db: AsyncSession,
        assessment: Assessment,
        total_score: float,
        percentage: float,
    ) -> Assessment:

        assessment.total_score = total_score
        assessment.percentage = percentage
        assessment.status = AssessmentStatus.COMPLETED
        assessment.ended_at = datetime.now(timezone.utc)

        await db.commit()
        await db.refresh(assessment)

        return assessment

    async def mark_assessment_abandoned(
        self,
        db: AsyncSession,
        assessment: Assessment,
    ) -> Assessment:

        assessment.status = AssessmentStatus.ABANDONED
        assessment.ended_at = datetime.now(timezone.utc)

        await db.commit()
        await db.refresh(assessment)

        return assessment

    async def get_in_progress_assessments(
        self,
        db: AsyncSession,
    ) -> list[Assessment]:

        result = await db.execute(
            select(Assessment).where(
                Assessment.assessment_type == AssessmentType.APTITUDE,
                Assessment.status == AssessmentStatus.IN_PROGRESS,
            )
        )

        return list(result.scalars().all())

    async def submit_assessment(
        self,
        db: AsyncSession,
        assessment_questions: list[AssessmentAptitudeQuestion],
    ) -> None:

        for question in assessment_questions:
            db.add(question)

        await db.commit()

    async def get_history(
        self,
        db: AsyncSession,
        candidate_id: int,
    ) -> list[Assessment]:

        result = await db.execute(
            select(Assessment)
            .where(
                Assessment.candidate_id == candidate_id,
                Assessment.assessment_type == AssessmentType.APTITUDE,
            )
            .order_by(
                Assessment.created_at.desc()
            )
        )

        return list(result.scalars().all())
    
    async def get_assessment_questions_by_assessment(
        self,
        db: AsyncSession,
        assessment_id: int,
    ) -> list[AssessmentAptitudeQuestion]:

        result = await db.execute(
            select(AssessmentAptitudeQuestion)
            .options(
                joinedload(
                    AssessmentAptitudeQuestion.question
                )
            )
            .where(
                AssessmentAptitudeQuestion.assessment_id == assessment_id
            )
            .order_by(
                AssessmentAptitudeQuestion.display_order
            )
        )

        return list(result.scalars().all())

aptitude_repository = AptitudeRepository()
