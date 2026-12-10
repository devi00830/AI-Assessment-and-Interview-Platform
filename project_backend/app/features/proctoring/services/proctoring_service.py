from datetime import datetime, timezone

from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.features.interviews.repositories.interview_repository import (
    interview_repository,
)

from app.features.proctoring.models.enums import (
    ModuleType,
    ProctoringStatus,
)

from app.features.proctoring.models.proctoring import (
    Proctoring,
)

from app.features.proctoring.models.violation import (
    Violation,
)

from app.features.proctoring.repositories.proctoring_repository import (
    proctoring_repository,
)

from app.features.proctoring.repositories.violation_repository import (
    violation_repository,
)

from app.features.proctoring.schemas import (
    ViolationCreateRequest,
)

from app.features.proctoring.services.violation_aggregator import (
    ViolationAggregator,
)

from app.features.proctoring.services.cheating_risk_analyzer import (
    CheatingRiskAnalyzer,
)


class ProctoringService:

    async def start_proctoring(
        self,
        db: AsyncSession,
        module_type: ModuleType,
        module_session_id: int,
    ) -> Proctoring:

        if module_type == ModuleType.INTERVIEW:

            interview = await interview_repository.get_by_id(
                db=db,
                interview_id=module_session_id,
            )

            if interview is None:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Interview not found",
                )

        existing_proctoring = (
            await proctoring_repository.get_active_by_module_session(
                db=db,
                module_type=module_type,
                module_session_id=module_session_id,
            )
        )

        if existing_proctoring is not None:
            return existing_proctoring

        proctoring = Proctoring(
            module_type=module_type,
            module_session_id=module_session_id,
            status=ProctoringStatus.ACTIVE,
        )

        return await proctoring_repository.create(
            db=db,
            proctoring=proctoring,
        )

    async def record_violation(
        self,
        db: AsyncSession,
        proctoring_id: int,
        data: ViolationCreateRequest,
    ) -> Proctoring:

        proctoring = await proctoring_repository.get_by_id(
            db=db,
            proctoring_id=proctoring_id,
        )

        if proctoring is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Proctoring session not found",
            )

        if proctoring.status == ProctoringStatus.COMPLETED:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Proctoring session already completed",
            )

        violation = Violation(
            proctoring_id=proctoring.id,
            violation_type=data.violation_type,
            severity=data.severity,
            description=data.description,
            snapshot_s3_key=data.snapshot_s3_key,
        )

        await violation_repository.create(
            db=db,
            violation=violation,
        )

        ViolationAggregator.aggregate(
            proctoring=proctoring,
            violation_type=data.violation_type,
        )

        proctoring.calculated_at = datetime.now(
            timezone.utc,
        )

        return await proctoring_repository.update(
            db=db,
            proctoring=proctoring,
        )

    async def get_proctoring(
        self,
        db: AsyncSession,
        proctoring_id: int,
    ) -> Proctoring:

        proctoring = await proctoring_repository.get_by_id(
            db=db,
            proctoring_id=proctoring_id,
        )

        if proctoring is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Proctoring session not found",
            )

        return proctoring

    async def get_risk_analysis(
        self,
        db: AsyncSession,
        proctoring_id: int,
    ) -> dict:

        proctoring = await proctoring_repository.get_by_id(
            db=db,
            proctoring_id=proctoring_id,
        )

        if proctoring is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Proctoring session not found",
            )

        return CheatingRiskAnalyzer.analyze(
            proctoring,
        )

    async def get_interview_risk_analysis(
        self,
        db: AsyncSession,
        interview_id: int,
    ) -> dict:

        proctoring = (
            await proctoring_repository.get_by_module_session(
                db=db,
                module_type=ModuleType.INTERVIEW,
                module_session_id=interview_id,
            )
        )

        if proctoring is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=(
                    "Proctoring session not found "
                    "for this interview"
                ),
            )

        analysis = CheatingRiskAnalyzer.analyze(
            proctoring,
        )

        return {
            "proctoring_id": proctoring.id,
            **analysis,
        }

    async def get_violations(
        self,
        db: AsyncSession,
        proctoring_id: int,
    ) -> list[Violation]:

        proctoring = await proctoring_repository.get_by_id(
            db=db,
            proctoring_id=proctoring_id,
        )

        if proctoring is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Proctoring session not found",
            )

        return await violation_repository.get_by_proctoring_id(
            db=db,
            proctoring_id=proctoring_id,
        )

    async def finish_proctoring(
        self,
        db: AsyncSession,
        proctoring_id: int,
    ) -> Proctoring:

        proctoring = await proctoring_repository.get_by_id(
            db=db,
            proctoring_id=proctoring_id,
        )

        if proctoring is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Proctoring session not found",
            )

        if proctoring.status == ProctoringStatus.COMPLETED:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Proctoring session already completed",
            )

        proctoring.status = ProctoringStatus.COMPLETED

        proctoring.ended_at = datetime.now(
            timezone.utc,
        )

        return await proctoring_repository.update(
            db=db,
            proctoring=proctoring,
        )


proctoring_service = ProctoringService()