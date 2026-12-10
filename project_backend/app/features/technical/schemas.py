from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field

from app.features.aptitude.model import AssessmentStatus, Difficulty
from .model import TechnicalQuestionType, Technology


class StartTechnicalAssessmentRequest(BaseModel):
    technology: Technology


class TechnicalQuestionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    technology: Technology
    question_type: TechnicalQuestionType
    difficulty: Difficulty
    question: str
    option_a: str | None
    option_b: str | None
    option_c: str | None
    option_d: str | None
    marks: int


class StartTechnicalAssessmentResponse(BaseModel):
    assessment_id: int
    technology: Technology
    duration: int
    questions: list[TechnicalQuestionResponse]


class SaveTechnicalAnswerRequest(BaseModel):
    assessment_id: int
    question_id: int
    selected_answer: str = Field(min_length=1)


class MessageResponse(BaseModel):
    message: str


class SubmitTechnicalAssessmentRequest(BaseModel):
    assessment_id: int


class TechnicalAssessmentResultResponse(BaseModel):
    assessment_id: int
    total_questions: int
    attempted_questions: int
    correct_answers: int
    total_marks: float
    obtained_marks: float
    percentage: float
    status: AssessmentStatus


class TechnicalAssessmentHistoryItem(BaseModel):
    assessment_id: int
    technology: Technology
    status: AssessmentStatus
    total_score: Decimal | None
    percentage: Decimal | None
    started_at: datetime | None
    ended_at: datetime | None
    created_at: datetime


class TechnicalAssessmentHistoryResponse(BaseModel):
    history: list[TechnicalAssessmentHistoryItem]


class TechnicalAssessmentReviewQuestion(TechnicalQuestionResponse):
    selected_answer: str | None
    obtained_marks: Decimal | None
    display_order: int


class TechnicalAssessmentReviewResponse(BaseModel):
    assessment_id: int
    technology: Technology
    status: AssessmentStatus
    duration: int
    total_score: Decimal | None
    percentage: Decimal | None
    questions: list[TechnicalAssessmentReviewQuestion]
