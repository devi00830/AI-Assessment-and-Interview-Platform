from datetime import datetime

from pydantic import BaseModel
from pydantic import ConfigDict


# ============================================================
# Interview Analytics Response
# ============================================================

class InterviewAnalyticsResponse(BaseModel):

    id: int

    interview_id: int
    
    interview_type: str
 
    technical_score: float

    communication_score: float

    confidence_score: float

    overall_score: float

    # --------------------------------------------------------
    # Question Statistics
    # --------------------------------------------------------

    total_questions: int

    answered_questions: int

    skipped_questions: int

    # --------------------------------------------------------
    # Structured AI Feedback
    # --------------------------------------------------------

    strengths: list[str]

    improvements: list[str]

    overall_assessment: str

    # --------------------------------------------------------
    # Backward Compatibility
    # --------------------------------------------------------

    feedback: str

    generated_at: datetime

    model_config = ConfigDict(
        from_attributes=True
    )


# ============================================================
# Interview Report Response
# ============================================================

class InterviewReportResponse(
    InterviewAnalyticsResponse
):
    pass


# ============================================================
# Individual Question Report
# ============================================================

class InterviewQuestionReportResponse(BaseModel):

    question_number: int

    question: str

    question_type: str

    difficulty: str

    answer: str | None

    time_taken_seconds: int

    is_skipped: bool


# ============================================================
# Detailed Interview Report
# ============================================================

class InterviewDetailedReportResponse(BaseModel):

    interview_id: int

    job_role: str

    interview_type: str

    total_questions: int

    answered_questions: int

    skipped_questions: int

    questions: list[InterviewQuestionReportResponse]


# ============================================================
# Interview History Item
# ============================================================

class InterviewHistoryItemResponse(BaseModel):

    interview_id: int

    job_role: str

    interview_type: str

    technical_score: float

    communication_score: float

    confidence_score: float

    overall_score: float

    # --------------------------------------------------------
    # Question Statistics
    # --------------------------------------------------------

    total_questions: int

    answered_questions: int

    skipped_questions: int

    generated_at: datetime


# ============================================================
# Interview History Response
# ============================================================

class InterviewHistoryResponse(BaseModel):

    interviews: list[InterviewHistoryItemResponse]