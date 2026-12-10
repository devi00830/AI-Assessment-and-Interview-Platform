from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.features.candidates.model import Candidate

from app.features.interviews.models.interview import (
    InterviewStatus,
)

from app.features.interviews.repositories.interview_repository import (
    interview_repository,
)

from app.features.interviews.repositories.question_repository import (
    question_repository,
)

from app.features.interviews.repositories.response_repository import (
    response_repository,
)

from app.features.analytics.ai.gemini import (
    generate_interview_analysis,
)

from app.features.analytics.models.interview_analytics import (
    InterviewAnalytics,
)

from app.features.analytics.repositories.analytics_repository import (
    analytics_repository,
)


class AnalyticsService:

    async def analyze_interview(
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
                detail="You are not allowed to access this interview",
            )

        if interview.status != InterviewStatus.COMPLETED:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Interview is not completed",
            )

        existing = await analytics_repository.get_by_interview_id(
            db=db,
            interview_id=interview.id,
        )

        questions = await question_repository.get_questions(
            db=db,
            interview_id=interview.id,
        )

        responses = (
            await response_repository.get_responses_by_interview(
                db=db,
                interview_id=interview.id,
            )
        )

        total_questions = len(questions)

        response_map = {
            response.interview_question_id: response
            for response in responses
        }

        answered_questions = 0
        skipped_questions = 0

        for question in questions:
            response = response_map.get(question.id)

            if (
                response
                and not response.is_skipped
                and response.answer_text
                and response.answer_text.strip()
            ):
                answered_questions += 1
            else:
                skipped_questions += 1

        interview_data = []

        for question in questions:
            response = response_map.get(question.id)

            interview_data.append(
                {
                    "question_number": question.question_number,
                    "question": question.question_text,
                    "question_type": question.question_type.value,
                    "difficulty": question.difficulty.value,
                    "answer": (
                        response.answer_text
                        if response and response.answer_text
                        else ""
                    ),
                    "time_taken_seconds": (
                        response.time_taken_seconds
                        if response
                        else 0
                    ),
                    "is_skipped": (
                        response.is_skipped
                        if response
                        else True
                    ),
                }
            )

        analysis = generate_interview_analysis(
            interview=interview,
            interview_data=interview_data,
        )

        if existing:
            existing.technical_score = analysis[
                "technical_score"
            ]

            existing.communication_score = analysis[
                "communication_score"
            ]

            existing.confidence_score = analysis[
                "confidence_score"
            ]

            existing.overall_score = analysis[
                "overall_score"
            ]

            existing.feedback = analysis[
                "overall_assessment"
            ]

            existing.strengths = analysis[
                "strengths"
            ]

            existing.improvements = analysis[
                "improvements"
            ]

            existing.overall_assessment = analysis[
                "overall_assessment"
            ]

            updated_analytics = (
                await analytics_repository.update(
                    db=db,
                    analytics=existing,
                )
            )

            return {
                "id": updated_analytics.id,
                "interview_id": updated_analytics.interview_id,
                "interview_type": interview.interview_type.value,
                "technical_score": float(
                    updated_analytics.technical_score
                ),
                "communication_score": float(
                    updated_analytics.communication_score
                ),
                "confidence_score": float(
                    updated_analytics.confidence_score
                ),
                "overall_score": float(
                    updated_analytics.overall_score
                ),
                "total_questions": total_questions,
                "answered_questions": answered_questions,
                "skipped_questions": skipped_questions,
                "strengths": updated_analytics.strengths,
                "improvements": updated_analytics.improvements,
                "overall_assessment": (
                    updated_analytics.overall_assessment
                ),
                "feedback": updated_analytics.feedback,
                "generated_at": updated_analytics.generated_at,
            }

        analytics = InterviewAnalytics(
            interview_id=interview.id,
            technical_score=analysis[
                "technical_score"
            ],
            communication_score=analysis[
                "communication_score"
            ],
            confidence_score=analysis[
                "confidence_score"
            ],
            overall_score=analysis[
                "overall_score"
            ],
            feedback=analysis[
                "overall_assessment"
            ],
            strengths=analysis[
                "strengths"
            ],
            improvements=analysis[
                "improvements"
            ],
            overall_assessment=analysis[
                "overall_assessment"
            ],
        )

        created_analytics = (
            await analytics_repository.create(
                db=db,
                analytics=analytics,
            )
        )

        return {
            "id": created_analytics.id,
            "interview_id": created_analytics.interview_id,
            "interview_type": interview.interview_type.value,
            "technical_score": float(
                created_analytics.technical_score
            ),
            "communication_score": float(
                created_analytics.communication_score
            ),
            "confidence_score": float(
                created_analytics.confidence_score
            ),
            "overall_score": float(
                created_analytics.overall_score
            ),
            "total_questions": total_questions,
            "answered_questions": answered_questions,
            "skipped_questions": skipped_questions,
            "strengths": created_analytics.strengths,
            "improvements": created_analytics.improvements,
            "overall_assessment": (
                created_analytics.overall_assessment
            ),
            "feedback": created_analytics.feedback,
            "generated_at": created_analytics.generated_at,
        }

    async def get_report(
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
                detail="You are not allowed to access this interview",
            )

        analytics = (
            await analytics_repository.get_by_interview_id(
                db=db,
                interview_id=interview.id,
            )
        )

        if analytics is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Interview report not found",
            )

        questions = await question_repository.get_questions(
            db=db,
            interview_id=interview.id,
        )

        responses = (
            await response_repository.get_responses_by_interview(
                db=db,
                interview_id=interview.id,
            )
        )

        total_questions = len(questions)

        response_map = {
            response.interview_question_id: response
            for response in responses
        }

        answered_questions = 0
        skipped_questions = 0

        for question in questions:
            response = response_map.get(question.id)

            if (
                response
                and not response.is_skipped
                and response.answer_text
                and response.answer_text.strip()
            ):
                answered_questions += 1
            else:
                skipped_questions += 1

        return {
            "id": analytics.id,
            "interview_id": analytics.interview_id,
            "interview_type": interview.interview_type.value,
            "technical_score": float(
                analytics.technical_score
            ),
            "communication_score": float(
                analytics.communication_score
            ),
            "confidence_score": float(
                analytics.confidence_score
            ),
            "overall_score": float(
                analytics.overall_score
            ),
            "total_questions": total_questions,
            "answered_questions": answered_questions,
            "skipped_questions": skipped_questions,
            "strengths": analytics.strengths,
            "improvements": analytics.improvements,
            "overall_assessment": (
                analytics.overall_assessment
            ),
            "feedback": analytics.feedback,
            "generated_at": analytics.generated_at,
        }

    async def get_interview_history(
        self,
        db: AsyncSession,
        candidate: Candidate,
    ):
        interviews = (
            await interview_repository.get_candidate_interviews(
                db=db,
                candidate_id=candidate.id,
            )
        )

        history = []

        for interview in interviews:
            if interview.status != InterviewStatus.COMPLETED:
                continue

            analytics = (
                await analytics_repository.get_by_interview_id(
                    db=db,
                    interview_id=interview.id,
                )
            )

            if analytics is None:
                continue

            questions = (
                await question_repository.get_questions(
                    db=db,
                    interview_id=interview.id,
                )
            )

            responses = (
                await response_repository
                .get_responses_by_interview(
                    db=db,
                    interview_id=interview.id,
                )
            )

            total_questions = len(questions)

            response_map = {
                response.interview_question_id: response
                for response in responses
            }

            answered_questions = 0
            skipped_questions = 0

            for question in questions:
                response = response_map.get(question.id)

                if (
                    response
                    and not response.is_skipped
                    and response.answer_text
                    and response.answer_text.strip()
                ):
                    answered_questions += 1
                else:
                    skipped_questions += 1

            history.append(
                {
                    "interview_id": interview.id,
                    "job_role": interview.job_role,
                    "interview_type": (
                        interview.interview_type.value
                    ),
                    "technical_score": float(
                        analytics.technical_score
                    ),
                    "communication_score": float(
                        analytics.communication_score
                    ),
                    "confidence_score": float(
                        analytics.confidence_score
                    ),
                    "overall_score": float(
                        analytics.overall_score
                    ),
                    "total_questions": total_questions,
                    "answered_questions": (
                        answered_questions
                    ),
                    "skipped_questions": (
                        skipped_questions
                    ),
                    "generated_at": (
                        analytics.generated_at
                    ),
                }
            )

        history.sort(
            key=lambda item: item["generated_at"],
            reverse=True,
        )

        return {
            "interviews": history,
        }


analytics_service = AnalyticsService()