from app.features.proctoring.models.enums import (
    ViolationType,
    RiskStatus,
)


VIOLATION_WEIGHTS = {
    ViolationType.TAB_SWITCH: 5,
    ViolationType.WINDOW_MINIMIZED: 8,
    ViolationType.BACKGROUND_VOICE: 10,
    ViolationType.FACE_MISSING: 15,
    ViolationType.MULTIPLE_FACES: 20,
}


RISK_THRESHOLDS = {
    RiskStatus.LOW: 20,
    RiskStatus.MEDIUM: 50,
}