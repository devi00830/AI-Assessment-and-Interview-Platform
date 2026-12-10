from datetime import datetime

from pydantic import BaseModel, ConfigDict

from app.features.proctoring.models.enums import (
    ModuleType,
    ProctoringStatus,
    RiskStatus,
    Severity,
    ViolationType,
)


class StartProctoringRequest(BaseModel):
    module_type: ModuleType
    module_session_id: int


class ProctoringResponse(BaseModel):
    id: int

    module_type: ModuleType
    module_session_id: int

    status: ProctoringStatus

    started_at: datetime
    ended_at: datetime | None

    face_missing_count: int
    multiple_faces_count: int
    tab_switch_count: int
    window_minimized_count: int
    background_voice_count: int

    total_violations: int

    risk_score: int
    risk_status: RiskStatus

    calculated_at: datetime

    model_config = ConfigDict(
        from_attributes=True,
    )


class ViolationCreateRequest(BaseModel):
    violation_type: ViolationType
    severity: Severity

    description: str | None = None
    snapshot_s3_key: str | None = None


class ViolationResponse(BaseModel):
    id: int

    proctoring_id: int

    violation_type: ViolationType
    severity: Severity

    description: str | None
    snapshot_s3_key: str | None

    occurred_at: datetime

    model_config = ConfigDict(
        from_attributes=True,
    )


class ProctoringSummaryResponse(BaseModel):
    face_missing_count: int
    multiple_faces_count: int
    tab_switch_count: int
    window_minimized_count: int
    background_voice_count: int

    total_violations: int

    risk_score: int
    risk_status: RiskStatus

    model_config = ConfigDict(
        from_attributes=True,
    )


class ProctoringRiskAnalysisResponse(BaseModel):
    proctoring_id: int
    risk_score: int
    risk_status: RiskStatus

    assessment: str

    indicators: list[str]