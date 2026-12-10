from enum import Enum


class ModuleType(str, Enum):
    INTERVIEW = "INTERVIEW"
    ASSESSMENT = "ASSESSMENT"


class ProctoringStatus(str, Enum):
    ACTIVE = "ACTIVE"
    COMPLETED = "COMPLETED"


class RiskStatus(str, Enum):
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"


class ViolationType(str, Enum):
    TAB_SWITCH = "TAB_SWITCH"
    WINDOW_MINIMIZED = "WINDOW_MINIMIZED"
    FACE_MISSING = "FACE_MISSING"
    MULTIPLE_FACES = "MULTIPLE_FACES"
    BACKGROUND_VOICE = "BACKGROUND_VOICE"


class Severity(str, Enum):
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"