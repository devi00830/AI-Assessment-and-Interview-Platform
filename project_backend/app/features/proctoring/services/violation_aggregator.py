from app.features.proctoring.models.enums import (
    ViolationType,
)

from app.features.proctoring.models.proctoring import (
    Proctoring,
)

from app.features.proctoring.services.risk_calculator import (
    RiskCalculator,
)


class ViolationAggregator:
    """
    Updates the aggregated violation counters on a
    Proctoring instance and recalculates its risk.

    This service does not perform database commits.
    The caller is responsible for persistence.
    """

    @staticmethod
    def aggregate(
        proctoring: Proctoring,
        violation_type: ViolationType,
    ) -> Proctoring:

        if violation_type == ViolationType.TAB_SWITCH:
            proctoring.tab_switch_count += 1

        elif violation_type == ViolationType.WINDOW_MINIMIZED:
            proctoring.window_minimized_count += 1

        elif violation_type == ViolationType.FACE_MISSING:
            proctoring.face_missing_count += 1

        elif violation_type == ViolationType.MULTIPLE_FACES:
            proctoring.multiple_faces_count += 1

        elif violation_type == ViolationType.BACKGROUND_VOICE:
            proctoring.background_voice_count += 1

        else:
            raise ValueError(
                f"Unsupported violation type: {violation_type}"
            )

        proctoring.total_violations += 1

        score, risk_status = RiskCalculator.calculate(
            proctoring
        )

        proctoring.risk_score = score
        proctoring.risk_status = risk_status

        return proctoring