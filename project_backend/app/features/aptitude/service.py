import random
from datetime import datetime, timedelta, timezone

from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.features.aptitude.model import (
    AptitudeCategory,
    AssessmentStatus,
)
from app.features.aptitude.repository import aptitude_repository
from app.features.aptitude.schemas import AptitudeQuestionResponse


class AptitudeService:

    @staticmethod
    def assessment_has_expired(assessment) -> bool:
        started_at = assessment.started_at or assessment.created_at
        expires_at = started_at + timedelta(
            seconds=assessment.duration_seconds
        )
        return datetime.now(timezone.utc) >= expires_at

    async def ensure_assessment_is_active(
        self,
        db: AsyncSession,
        assessment,
    ) -> None:

        if assessment.status != AssessmentStatus.IN_PROGRESS:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Assessment is no longer active.",
            )

        if self.assessment_has_expired(assessment):
            await self.complete_assessment(db, assessment)
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Assessment time has expired and was submitted automatically.",
            )

    async def complete_assessment(
        self,
        db: AsyncSession,
        assessment,
    ) -> dict:

        assessment_questions = (
            await aptitude_repository.get_assessment_questions(
                db=db,
                assessment_id=assessment.id,
            )
        )

        total_marks = 0
        obtained_marks = 0
        correct_answers = 0
        attempted_questions = 0

        for assessment_question in assessment_questions:
            question = assessment_question.question
            total_marks += question.marks

            if assessment_question.selected_option is not None:
                attempted_questions += 1

            if assessment_question.selected_option == question.correct_option:
                assessment_question.obtained_marks = question.marks
                obtained_marks += question.marks
                correct_answers += 1
            else:
                assessment_question.obtained_marks = 0

        await aptitude_repository.submit_assessment(
            db=db,
            assessment_questions=assessment_questions,
        )

        percentage = 0.0
        if total_marks > 0:
            percentage = (obtained_marks / total_marks) * 100

        await aptitude_repository.update_score(
            db=db,
            assessment=assessment,
            total_score=obtained_marks,
            percentage=percentage,
        )

        return {
            "assessment_id": assessment.id,
            "total_questions": len(assessment_questions),
            "attempted_questions": attempted_questions,
            "correct_answers": correct_answers,
            "total_marks": total_marks,
            "obtained_marks": obtained_marks,
            "percentage": round(percentage, 2),
            "status": AssessmentStatus.COMPLETED,
        }

    async def auto_submit_expired_assessments(
        self,
        db: AsyncSession,
    ) -> None:

        assessments = await aptitude_repository.get_in_progress_assessments(db)

        for assessment in assessments:
            if self.assessment_has_expired(assessment):
                await self.complete_assessment(db, assessment)

    async def start_assessment(
        self,
        db: AsyncSession,
        candidate_id: int,
    ):

        assessment = await aptitude_repository.create_assessment(
            db=db,
            candidate_id=candidate_id,
        )

        quantitative = await aptitude_repository.get_random_questions_by_category(
            db=db,
            category=AptitudeCategory.QUANTITATIVE,
            limit=5,
        )

        logical = await aptitude_repository.get_random_questions_by_category(
            db=db,
            category=AptitudeCategory.LOGICAL,
            limit=5,
        )

        verbal = await aptitude_repository.get_random_questions_by_category(
            db=db,
            category=AptitudeCategory.VERBAL,
            limit=5,
        )

        questions = quantitative + logical + verbal

        random.shuffle(questions)

        await aptitude_repository.assign_questions(
            db=db,
            assessment_id=assessment.id,
            questions=questions,
        )

        assessment_questions = (
            await aptitude_repository.get_assessment_questions(
                db=db,
                assessment_id=assessment.id,
            )
        )

        response_questions = [
            AptitudeQuestionResponse.model_validate(item.question)
            for item in assessment_questions
        ]

        return {
            "assessment_id": assessment.id,
            "duration": assessment.duration_seconds,
            "questions": response_questions,
        }

    async def save_answer(
        self,
        db: AsyncSession,
        candidate_id: int,
        assessment_id: int,
        question_id: int,
        selected_option: str,
    ):

        selected_option = selected_option.upper()

        if selected_option not in {"A", "B", "C", "D"}:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid option. Must be A, B, C or D.",
            )

        assessment = await aptitude_repository.get_assessment(
            db=db,
            assessment_id=assessment_id,
        )

        if assessment is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Assessment not found.",
            )

        if assessment.candidate_id != candidate_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You are not allowed to access this assessment.",
            )

        await self.ensure_assessment_is_active(db, assessment)

        saved_answer = await aptitude_repository.save_answer(
            db=db,
            assessment_id=assessment_id,
            question_id=question_id,
            selected_option=selected_option,
        )

        if saved_answer is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Question does not belong to this assessment.",
            )

        return {
            "message": "Answer saved successfully."
        }

    async def submit_assessment(
        self,
        db: AsyncSession,
        candidate_id: int,
        assessment_id: int,
    ):

        assessment = await aptitude_repository.get_assessment(
            db=db,
            assessment_id=assessment_id,
        )

        if assessment is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Assessment not found.",
            )

        if assessment.candidate_id != candidate_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You are not allowed to access this assessment.",
            )

        await self.ensure_assessment_is_active(db, assessment)

        return await self.complete_assessment(db, assessment)

    async def abandon_assessment(
        self,
        db: AsyncSession,
        candidate_id: int,
        assessment_id: int,
    ) -> None:

        assessment = await aptitude_repository.get_assessment(
            db=db,
            assessment_id=assessment_id,
        )

        if assessment is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Assessment not found.",
            )

        if assessment.candidate_id != candidate_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You are not allowed to access this assessment.",
            )

        await self.ensure_assessment_is_active(db, assessment)
        await aptitude_repository.mark_assessment_abandoned(db, assessment)
    async def get_history(
        self,
        db: AsyncSession,
        candidate_id: int,
    ):

        history = await aptitude_repository.get_history(
            db=db,
            candidate_id=candidate_id,
        )

        response = []

        for assessment in history:

            response.append(
                {
                    "assessment_id": assessment.id,
                    "status": assessment.status,
                    "total_score": assessment.total_score,
                    "percentage": assessment.percentage,
                    "started_at": assessment.started_at,
                    "ended_at": assessment.ended_at,
                    "created_at": assessment.created_at,
                }
            )

        return {
            "history": response
        }

    async def get_assessment(
        self,
        db: AsyncSession,
        candidate_id: int,
        assessment_id: int,
    ):

        assessment = await aptitude_repository.get_assessment(
            db=db,
            assessment_id=assessment_id,
        )

        if assessment is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Assessment not found.",
            )

        if assessment.candidate_id != candidate_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You are not allowed to access this assessment.",
            )

        assessment_questions = (
            await aptitude_repository.get_assessment_questions(
                db=db,
                assessment_id=assessment_id,
            )
        )

        questions = []

        for item in assessment_questions:

            question = item.question

            questions.append(
                {
                    "id": question.id,
                    "category": question.category,
                    "difficulty": question.difficulty,
                    "question": question.question,
                    "option_a": question.option_a,
                    "option_b": question.option_b,
                    "option_c": question.option_c,
                    "option_d": question.option_d,
                    "marks": question.marks,
                }
            )

        return {
            "assessment_id": assessment.id,
            "duration": assessment.duration_seconds,
            "questions": questions,
        }
aptitude_service = AptitudeService()
