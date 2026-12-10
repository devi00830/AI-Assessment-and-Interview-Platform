from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict


class InterviewCreateRequest(BaseModel):
    interview_type: Literal[
        "TECHNICAL",
        "HR",
        "BEHAVIORAL",
    ]
    job_role: str


class InterviewResponse(BaseModel):
    id: int
    candidate_id: int
    interview_type: str
    job_role: str
    status: str
    started_at: datetime
    ended_at: datetime | None
    duration_seconds: int | None
    created_at: datetime

    model_config = ConfigDict(
        from_attributes=True,
    )


class InterviewFinishResponse(BaseModel):
    id: int
    status: str
    ended_at: datetime
    duration_seconds: int

    model_config = ConfigDict(
        from_attributes=True,
    )


class InterviewSummaryResponse(BaseModel):
    id: int
    interview_type: str
    job_role: str
    status: str
    created_at: datetime

    model_config = ConfigDict(
        from_attributes=True,
    )


class InterviewQuestionResponse(BaseModel):
    question_id: int
    question_number: int
    question_text: str
    question_type: str
    difficulty: str


class InterviewDetailQuestionResponse(BaseModel):
    question_id: int
    question_number: int
    question_text: str
    answer_text: str | None
    is_skipped: bool
    difficulty: str
    question_type: str


class InterviewDetailResponse(BaseModel):
    id: int
    interview_type: str
    job_role: str
    status: str
    started_at: datetime
    ended_at: datetime | None
    duration_seconds: int | None
    questions: list[InterviewDetailQuestionResponse]


class NextQuestionResponse(BaseModel):
    completed: bool
    question_id: int | None = None
    question_number: int | None = None
    question_text: str | None = None
    difficulty: str | None = None
    question_type: str | None = None


class SaveResponseRequest(BaseModel):
    question_id: int
    answer_text: str


class SaveResponseResponse(BaseModel):
    response_id: int
    saved: bool    