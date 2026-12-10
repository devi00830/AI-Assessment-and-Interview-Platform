from datetime import datetime, timezone

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import joinedload

from app.features.aptitude.model import Assessment, AssessmentStatus, AssessmentType
from .model import AssessmentTechnicalQuestion, TechnicalAssessmentDetail, TechnicalQuestion, Technology


class TechnicalRepository:
    async def get_random_questions(self, db: AsyncSession, technology: Technology) -> list[TechnicalQuestion]:
        result = await db.execute(
            select(TechnicalQuestion)
            .where(TechnicalQuestion.technology == technology)
            .order_by(func.random())
            .limit(20)
        )
        return list(result.scalars().all())

    async def create_assessment(self, db: AsyncSession, candidate_id: int, technology: Technology) -> Assessment:
        assessment = Assessment(candidate_id=candidate_id, assessment_type=AssessmentType.TECHNICAL,
                                status=AssessmentStatus.IN_PROGRESS, duration_seconds=1800,
                                started_at=datetime.now(timezone.utc))
        db.add(assessment)
        await db.flush()
        db.add(TechnicalAssessmentDetail(assessment_id=assessment.id, selected_technology=technology))
        await db.commit()
        await db.refresh(assessment)
        return assessment

    async def assign_questions(self, db: AsyncSession, assessment_id: int, questions: list[TechnicalQuestion]) -> None:
        db.add_all([AssessmentTechnicalQuestion(assessment_id=assessment_id, question_id=question.id,
                                                display_order=index)
                    for index, question in enumerate(questions, start=1)])
        await db.commit()

    async def get_assessment(self, db: AsyncSession, assessment_id: int) -> Assessment | None:
        result = await db.execute(select(Assessment).where(Assessment.id == assessment_id,
                                                           Assessment.assessment_type == AssessmentType.TECHNICAL))
        return result.scalar_one_or_none()

    async def get_assessment_questions(self, db: AsyncSession, assessment_id: int) -> list[AssessmentTechnicalQuestion]:
        result = await db.execute(select(AssessmentTechnicalQuestion).options(joinedload(AssessmentTechnicalQuestion.question))
                                  .where(AssessmentTechnicalQuestion.assessment_id == assessment_id)
                                  .order_by(AssessmentTechnicalQuestion.display_order))
        return list(result.scalars().all())

    async def save_answer(self, db: AsyncSession, assessment_id: int, question_id: int, answer: str) -> AssessmentTechnicalQuestion | None:
        result = await db.execute(select(AssessmentTechnicalQuestion).where(
            AssessmentTechnicalQuestion.assessment_id == assessment_id,
            AssessmentTechnicalQuestion.question_id == question_id))
        item = result.scalar_one_or_none()
        if item is None:
            return None
        item.selected_answer = answer
        await db.commit()
        return item

    async def complete(self, db: AsyncSession, assessment: Assessment, questions: list[AssessmentTechnicalQuestion],
                       total_score: float, percentage: float) -> None:
        for item in questions:
            db.add(item)
        assessment.total_score = total_score
        assessment.percentage = percentage
        assessment.status = AssessmentStatus.COMPLETED
        assessment.ended_at = datetime.now(timezone.utc)
        await db.commit()

    async def abandon(self, db: AsyncSession, assessment: Assessment) -> None:
        assessment.status = AssessmentStatus.ABANDONED
        assessment.ended_at = datetime.now(timezone.utc)
        await db.commit()

    async def get_in_progress(self, db: AsyncSession) -> list[Assessment]:
        result = await db.execute(select(Assessment).where(Assessment.assessment_type == AssessmentType.TECHNICAL,
                                                           Assessment.status == AssessmentStatus.IN_PROGRESS))
        return list(result.scalars().all())

    async def get_history(self, db: AsyncSession, candidate_id: int) -> list[tuple[Assessment, TechnicalAssessmentDetail | None]]:
        result = await db.execute(select(Assessment, TechnicalAssessmentDetail).outerjoin(
            TechnicalAssessmentDetail, TechnicalAssessmentDetail.assessment_id == Assessment.id).where(
            Assessment.candidate_id == candidate_id, Assessment.assessment_type == AssessmentType.TECHNICAL
        ).order_by(Assessment.created_at.desc()))
        return list(result.all())

    async def get_detail(self, db: AsyncSession, assessment_id: int) -> TechnicalAssessmentDetail | None:
        result = await db.execute(select(TechnicalAssessmentDetail).where(TechnicalAssessmentDetail.assessment_id == assessment_id))
        return result.scalar_one_or_none()


technical_repository = TechnicalRepository()
