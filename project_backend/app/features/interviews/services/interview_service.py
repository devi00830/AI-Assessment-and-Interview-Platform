from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from datetime import datetime, timezone

from app.features.candidates.model import Candidate

from app.features.interviews.models.interview import (
    Interview,
    InterviewStatus,
)

from app.features.interviews.repositories.interview_repository import (
    interview_repository,
)

from app.features.interviews.models.interview_question import (
    InterviewQuestion,
    Difficulty,
)

from app.features.interviews.repositories.question_repository import (
    question_repository,
)

from app.features.interviews.repositories.response_repository import (
    response_repository,
)

from app.features.interviews.models.interview_response import (
    InterviewResponse,
)

from app.features.interviews.schemas import (
    SaveResponseRequest,
    InterviewCreateRequest,
)

from app.features.interviews.ai.gemini import (
    generate_interview_question,
)

from app.features.interviews.models import interview


# --------------------------------------------------
# ADDED: Proctoring imports
# --------------------------------------------------

from app.features.proctoring.models.enums import (
    ModuleType,
    ProctoringStatus,
)

from app.features.proctoring.repositories.proctoring_repository import (
    proctoring_repository,
)


class InterviewService:

    def _get_max_questions(
        self,
        interview_type: str,
    ) -> int:

        if interview_type == "TECHNICAL":
            return 5

        return 3

    async def create_interview(
        self,
        db: AsyncSession,
        candidate: Candidate,
        data: InterviewCreateRequest,
    ) -> Interview:

        existing = await interview_repository.get_active_interview(
            db=db,
            candidate_id=candidate.id,
        )

        if existing:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Candidate already has an active interview",
            )

        interview = Interview(
            candidate_id=candidate.id,
            interview_type=data.interview_type,
            job_role=data.job_role,
            status=InterviewStatus.IN_PROGRESS,
        )

        return await interview_repository.create(
            db=db,
            interview=interview,
        )

    async def generate_next_question(
        self,
        db: AsyncSession,
        candidate: Candidate,
        interview_id: int,
    ) -> dict:

        interview = await interview_repository.get_by_id(
            db=db,
            interview_id=interview_id,
        )

        if interview is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Interview not found",
            )

        if interview.candidate_id != candidate.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You are not allowed to access this interview",
            )

        if interview.status != InterviewStatus.IN_PROGRESS:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Interview is already completed",
            )

        previous_questions = await question_repository.get_questions(
            db=db,
            interview_id=interview.id,
        )

        previous_responses = (
            await response_repository.get_responses_by_interview(
                db=db,
                interview_id=interview.id,
            )
        )

        max_questions = self._get_max_questions(
            interview.interview_type.value,
        )

        if len(previous_questions) >= max_questions:
            return {
                "completed": True,
                "question_id": None,
                "question_number": None,
                "question_text": None,
                "difficulty": None,
                "question_type": None,
            }

        try:
            ai_response = generate_interview_question(
                interview=interview,
                previous_questions=previous_questions,
                previous_responses=previous_responses,
            )

        except Exception:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail=(
                    "AI service is temporarily unavailable. "
                    "Please try again."
                ),
            )

        question = InterviewQuestion(
            interview_id=interview.id,
            question_number=len(previous_questions) + 1,
            question_text=ai_response["question"],
            difficulty=Difficulty(
                ai_response["difficulty"],
            ),
            question_type=interview.interview_type,
        )

        saved_question = (
            await question_repository.create_question(
                db=db,
                question=question,
            )
        )

        return {
            "completed": False,
            "question_id": saved_question.id,
            "question_number": saved_question.question_number,
            "question_text": saved_question.question_text,
            "difficulty": saved_question.difficulty.value,
            "question_type": (
                saved_question.question_type.value
            ),
        }

    async def save_response(
        self,
        db: AsyncSession,
        candidate: Candidate,
        interview_id: int,
        data: SaveResponseRequest,
    ):

        interview = await interview_repository.get_by_id(
            db=db,
            interview_id=interview_id,
        )

        if interview is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Interview not found",
            )

        if interview.candidate_id != candidate.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=(
                    "You are not allowed to access this interview"
                ),
            )

        if interview.status != InterviewStatus.IN_PROGRESS:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Interview is already completed",
            )

        question = await question_repository.get_question_by_id(
            db=db,
            question_id=data.question_id,
        )

        if question is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Question not found",
            )

        if question.interview_id != interview.id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    "Question does not belong to this interview"
                ),
            )

        existing_response = (
            await response_repository.get_response_by_question(
                db=db,
                question_id=question.id,
            )
        )

        if existing_response:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Response already submitted",
            )

        response = InterviewResponse(
            interview_question_id=question.id,
            answer_text=data.answer_text,
            is_skipped=False,
        )

        saved_response = (
            await response_repository.create_response(
                db=db,
                response=response,
            )
        )

        return {
            "response_id": saved_response.id,
            "saved": True,
        }

    async def finish_interview(
        self,
        db: AsyncSession,
        candidate: Candidate,
        interview_id: int,
    ) -> Interview:

        interview = await interview_repository.get_by_id(
            db=db,
            interview_id=interview_id,
        )

        if interview is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Interview not found",
            )

        if interview.candidate_id != candidate.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You are not allowed to access this interview",
            )

        if interview.status != InterviewStatus.IN_PROGRESS:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Interview is already completed",
            )

        proctoring = (
            await proctoring_repository.get_active_by_module_session(
                db=db,
                module_type=ModuleType.INTERVIEW,
                module_session_id=interview.id,
            )
        )

        if proctoring is not None:
            proctoring.status = ProctoringStatus.COMPLETED
            proctoring.ended_at = datetime.now(
                timezone.utc,
            )

        # --------------------------------------------------
        # FIX: Keep ended_at timezone-aware.
        # Normalize started_at if it is returned as naive.
        # --------------------------------------------------

        interview.ended_at = datetime.now(
            timezone.utc,
        )

        started_at = interview.started_at

        if started_at.tzinfo is None:
            started_at = started_at.replace(
                tzinfo=timezone.utc,
            )

        interview.duration_seconds = int(
            (
                interview.ended_at -
                started_at
            ).total_seconds()
        )

        interview.status = InterviewStatus.COMPLETED

        try:
            await db.commit()
            await db.refresh(interview)

            if proctoring is not None:
                await db.refresh(proctoring)

            return interview

        except Exception:
            await db.rollback()
            raise

    async def get_interview_details(
        self,
        db: AsyncSession,
        candidate: Candidate,
        interview_id: int,
    ):

        interview = await interview_repository.get_by_id(
            db=db,
            interview_id=interview_id,
        )

        if interview is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Interview not found",
            )

        if interview.candidate_id != candidate.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=(
                    "You are not allowed to access this interview"
                ),
            )

        questions = await question_repository.get_questions(
            db=db,
            interview_id=interview.id,
        )

        responses = (
            await response_repository
            .get_responses_by_interview(
                db=db,
                interview_id=interview.id,
            )
        )

        response_map = {
            response.interview_question_id: response
            for response in responses
        }

        question_details = []

        for question in questions:

            response = response_map.get(
                question.id,
            )

            question_details.append(
                {
                    "question_id": question.id,
                    "question_number": (
                        question.question_number
                    ),
                    "question_text": (
                        question.question_text
                    ),
                    "answer_text": (
                        response.answer_text
                        if response
                        else None
                    ),
                    "is_skipped": (
                        response.is_skipped
                        if response
                        else False
                    ),
                    "difficulty": (
                        question.difficulty.value
                    ),
                    "question_type": (
                        question.question_type.value
                    ),
                }
            )

        return {
            "id": interview.id,
            "interview_type": (
                interview.interview_type.value
            ),
            "job_role": interview.job_role,
            "status": interview.status.value,
            "started_at": interview.started_at,
            "ended_at": interview.ended_at,
            "duration_seconds": (
                interview.duration_seconds
            ),
            "questions": question_details,
        }

    async def get_candidate_interviews(
        self,
        db: AsyncSession,
        candidate: Candidate,
    ):

        interviews = (
            await interview_repository
            .get_candidate_interviews(
                db=db,
                candidate_id=candidate.id,
            )
        )

        return [
            {
                "id": interview.id,
                "interview_type": (
                    interview.interview_type.value
                ),
                "job_role": interview.job_role,
                "status": interview.status.value,
                "created_at": interview.created_at,
            }
            for interview in interviews
        ]


interview_service = InterviewService()