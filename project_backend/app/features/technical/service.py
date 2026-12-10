from datetime import datetime, timedelta, timezone

from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.features.aptitude.model import AssessmentStatus
from .model import Technology
from .repository import technical_repository


class TechnicalService:
    @staticmethod
    def _expired(assessment) -> bool:
        started_at = assessment.started_at or assessment.created_at
        return datetime.now(timezone.utc) >= started_at + timedelta(seconds=assessment.duration_seconds)

    @staticmethod
    def _normalise_answer(answer: str | None) -> tuple[str, ...]:
        if not answer:
            return ()
        return tuple(sorted({part.strip().upper() for part in answer.split(",") if part.strip()}))

    async def _ensure_active(self, db: AsyncSession, assessment) -> None:
        if assessment.status != AssessmentStatus.IN_PROGRESS:
            raise HTTPException(status_code=400, detail="Assessment is no longer active.")
        if self._expired(assessment):
            await self.complete_assessment(db, assessment)
            raise HTTPException(status_code=400, detail="Assessment time has expired and was submitted automatically.")

    async def complete_assessment(self, db: AsyncSession, assessment) -> dict:
        items = await technical_repository.get_assessment_questions(db, assessment.id)
        total_marks = sum(item.question.marks for item in items)
        attempted = sum(item.selected_answer is not None for item in items)
        correct = 0
        obtained = 0
        for item in items:
            if self._normalise_answer(item.selected_answer) == self._normalise_answer(item.question.correct_answer):
                item.obtained_marks = item.question.marks
                obtained += item.question.marks
                correct += 1
            else:
                item.obtained_marks = 0
        percentage = (obtained / total_marks * 100) if total_marks else 0
        await technical_repository.complete(db, assessment, items, obtained, percentage)
        return {"assessment_id": assessment.id, "total_questions": len(items), "attempted_questions": attempted,
                "correct_answers": correct, "total_marks": total_marks, "obtained_marks": obtained,
                "percentage": round(percentage, 2), "status": AssessmentStatus.COMPLETED}

    async def auto_submit_expired_assessments(self, db: AsyncSession) -> None:
        for assessment in await technical_repository.get_in_progress(db):
            if self._expired(assessment):
                await self.complete_assessment(db, assessment)

    async def start_assessment(self, db: AsyncSession, candidate_id: int, technology: Technology) -> dict:
        questions = await technical_repository.get_random_questions(db, technology)
        if len(questions) < 20:
            raise HTTPException(status_code=400, detail="At least 20 questions are required for the selected technology.")
        assessment = await technical_repository.create_assessment(db, candidate_id, technology)
        await technical_repository.assign_questions(db, assessment.id, questions)
        return {"assessment_id": assessment.id, "technology": technology, "duration": assessment.duration_seconds,
                "questions": questions}

    async def _owned_assessment(self, db: AsyncSession, candidate_id: int, assessment_id: int):
        assessment = await technical_repository.get_assessment(db, assessment_id)
        if assessment is None:
            raise HTTPException(status_code=404, detail="Assessment not found.")
        if assessment.candidate_id != candidate_id:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="You are not allowed to access this assessment.")
        return assessment

    async def save_answer(self, db: AsyncSession, candidate_id: int, assessment_id: int, question_id: int, selected_answer: str) -> dict:
        assessment = await self._owned_assessment(db, candidate_id, assessment_id)
        await self._ensure_active(db, assessment)
        item = await technical_repository.save_answer(db, assessment_id, question_id, selected_answer.strip())
        if item is None:
            raise HTTPException(status_code=404, detail="Question does not belong to this assessment.")
        return {"message": "Answer saved successfully."}

    async def submit_assessment(self, db: AsyncSession, candidate_id: int, assessment_id: int) -> dict:
        assessment = await self._owned_assessment(db, candidate_id, assessment_id)
        await self._ensure_active(db, assessment)
        return await self.complete_assessment(db, assessment)

    async def abandon_assessment(self, db: AsyncSession, candidate_id: int, assessment_id: int) -> None:
        assessment = await self._owned_assessment(db, candidate_id, assessment_id)
        await self._ensure_active(db, assessment)
        await technical_repository.abandon(db, assessment)

    async def get_history(self, db: AsyncSession, candidate_id: int) -> dict:
        history = await technical_repository.get_history(db, candidate_id)
        return {"history": [{"assessment_id": assessment.id, "technology": detail.selected_technology,
                             "status": assessment.status, "total_score": assessment.total_score, "percentage": assessment.percentage,
                             "started_at": assessment.started_at, "ended_at": assessment.ended_at, "created_at": assessment.created_at}
                            for assessment, detail in history]}

    async def get_review(self, db: AsyncSession, candidate_id: int, assessment_id: int) -> dict:
        assessment = await self._owned_assessment(db, candidate_id, assessment_id)
        detail = await technical_repository.get_detail(db, assessment_id)
        items = await technical_repository.get_assessment_questions(db, assessment_id)
        return {"assessment_id": assessment.id, "technology": detail.selected_technology,
                "status": assessment.status, "duration": assessment.duration_seconds, "total_score": assessment.total_score,
                "percentage": assessment.percentage, "questions": [{"id": item.question.id, "technology": item.question.technology,
                "question_type": item.question.question_type, "difficulty": item.question.difficulty, "question": item.question.question,
                "option_a": item.question.option_a, "option_b": item.question.option_b, "option_c": item.question.option_c,
                "option_d": item.question.option_d, "marks": item.question.marks, "selected_answer": item.selected_answer,
                "obtained_marks": item.obtained_marks, "display_order": item.display_order} for item in items]}


technical_service = TechnicalService()
