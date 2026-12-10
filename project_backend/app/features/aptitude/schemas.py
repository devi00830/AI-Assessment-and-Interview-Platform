from datetime import datetime
from decimal import Decimal
from typing import List

from pydantic import BaseModel, ConfigDict

from .model import (
    AptitudeCategory,
    AssessmentStatus,
    Difficulty,
)


# ---------------------------------------
# Create Question (Admin)
# ---------------------------------------

class AptitudeQuestionCreate(BaseModel):
    category: AptitudeCategory
    difficulty: Difficulty

    question: str

    option_a: str
    option_b: str
    option_c: str
    option_d: str

    correct_option: str

    marks: int = 1


# ---------------------------------------
# Question Response
# ---------------------------------------

class AptitudeQuestionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int

    category: AptitudeCategory
    difficulty: Difficulty

    question: str

    option_a: str
    option_b: str
    option_c: str
    option_d: str

    marks: int


# ---------------------------------------
# Start Assessment Response
# ---------------------------------------

class StartAssessmentResponse(BaseModel):
    assessment_id: int

    duration: int

    questions: List[AptitudeQuestionResponse]


# ---------------------------------------
# Save Answer
# ---------------------------------------

class SaveAnswerRequest(BaseModel):
    assessment_id: int

    question_id: int

    selected_option: str


class SaveAnswerResponse(BaseModel):
    message: str


# ---------------------------------------
# Submit Assessment
# ---------------------------------------

class SubmitAssessmentRequest(BaseModel):
    assessment_id: int


class AbandonAssessmentRequest(BaseModel):
    assessment_id: int


class AbandonAssessmentResponse(BaseModel):
    message: str


# ---------------------------------------
# Assessment Result
# ---------------------------------------

class AssessmentResultResponse(BaseModel):
    assessment_id: int

    total_questions: int

    attempted_questions: int

    correct_answers: int

    total_marks: float

    obtained_marks: float

    percentage: float

    status: AssessmentStatus


# ---------------------------------------
# Assessment History
# ---------------------------------------

class AssessmentHistoryItem(BaseModel):
    assessment_id: int

    status: AssessmentStatus

    total_score: Decimal | None

    percentage: Decimal | None

    started_at: datetime | None

    ended_at: datetime | None

    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class AssessmentHistoryResponse(BaseModel):
    history: List[AssessmentHistoryItem]
