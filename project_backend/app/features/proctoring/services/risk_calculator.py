from typing import Tuple

from app.features.proctoring.constants import (
    RISK_THRESHOLDS,
    VIOLATION_WEIGHTS,
)

from app.features.proctoring.models.enums import (
    RiskStatus,
    ViolationType,
)

from app.features.proctoring.models.proctoring import (
    Proctoring,
)


class RiskCalculator:
    """
    Calculates the current risk score and risk status
    from the aggregated violation counters stored
    on the Proctoring model.

    This class does NOT modify or save the database.
    """

    @staticmethod
    def calculate(
        proctoring: Proctoring,
    ) -> Tuple[int, RiskStatus]:

        score = (
            proctoring.tab_switch_count
            * VIOLATION_WEIGHTS[
                ViolationType.TAB_SWITCH
            ]
        )

        score += (
            proctoring.window_minimized_count
            * VIOLATION_WEIGHTS[
                ViolationType.WINDOW_MINIMIZED
            ]
        )

        score += (
            proctoring.background_voice_count
            * VIOLATION_WEIGHTS[
                ViolationType.BACKGROUND_VOICE
            ]
        )

        score += (
            proctoring.face_missing_count
            * VIOLATION_WEIGHTS[
                ViolationType.FACE_MISSING
            ]
        )

        score += (
            proctoring.multiple_faces_count
            * VIOLATION_WEIGHTS[
                ViolationType.MULTIPLE_FACES
            ]
        )

        # Risk score must remain within 0–100.
        score = min(score, 100)

        if score <= RISK_THRESHOLDS[RiskStatus.LOW]:
            status = RiskStatus.LOW

        elif score <= RISK_THRESHOLDS[RiskStatus.MEDIUM]:
            status = RiskStatus.MEDIUM

        else:
            status = RiskStatus.HIGH

        return score, status