from app.features.proctoring.models.enums import (
    RiskStatus,
)

from app.features.proctoring.models.proctoring import (
    Proctoring,
)


class CheatingRiskAnalyzer:

    @staticmethod
    def analyze(
        proctoring: Proctoring,
    ) -> dict:

        indicators = []

        # ------------------------------------------
        # Browser activity
        # ------------------------------------------

        if proctoring.tab_switch_count > 0:
            indicators.append(
                "Browser tab switching detected."
            )

        if proctoring.window_minimized_count > 0:
            indicators.append(
                "Interview window lost focus."
            )

        # ------------------------------------------
        # Face activity
        # ------------------------------------------

        if proctoring.face_missing_count > 0:
            indicators.append(
                "Candidate face was not detected."
            )

        if proctoring.multiple_faces_count > 0:
            indicators.append(
                "Multiple faces detected."
            )

        # ------------------------------------------
        # Audio activity
        # ------------------------------------------

        if proctoring.background_voice_count > 0:
            indicators.append(
                "Background voice detected."
            )

        # ------------------------------------------
        # Overall assessment
        # ------------------------------------------

        if proctoring.risk_status == RiskStatus.HIGH:
            assessment = "HIGH_RISK"

        elif proctoring.risk_status == RiskStatus.MEDIUM:
            assessment = "SUSPICIOUS"

        else:
            assessment = "LOW_RISK"

        # ------------------------------------------
        # Violation breakdown
        # ------------------------------------------

        violation_summary = {
            "tab_switch_count": proctoring.tab_switch_count,
            "window_minimized_count": (
                proctoring.window_minimized_count
            ),
            "face_missing_count": (
                proctoring.face_missing_count
            ),
            "multiple_faces_count": (
                proctoring.multiple_faces_count
            ),
            "background_voice_count": (
                proctoring.background_voice_count
            ),
            "total_violations": (
                proctoring.total_violations
            ),
        }

        return {
            "risk_score": proctoring.risk_score,
            "risk_status": proctoring.risk_status,
            "assessment": assessment,
            "indicators": indicators,
            "violation_summary": violation_summary,
        }