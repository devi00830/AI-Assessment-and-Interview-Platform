from datetime import datetime

from sqlalchemy import DateTime
from sqlalchemy import Enum as SqlEnum
from sqlalchemy import Integer
from sqlalchemy import func
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column

from app.core.database import Base

from app.features.proctoring.models.enums import (
    ModuleType,
    ProctoringStatus,
    RiskStatus,
)


class Proctoring(Base):
    __tablename__ = "proctoring"

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        autoincrement=True,
    )

    module_type: Mapped[ModuleType] = mapped_column(
        SqlEnum(
            ModuleType,
            name="module_type",
        ),
        nullable=False,
    )

    module_session_id: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
    )

    status: Mapped[ProctoringStatus] = mapped_column(
        SqlEnum(
            ProctoringStatus,
            name="proctoring_status",
        ),
        nullable=False,
        default=ProctoringStatus.ACTIVE,
    )

    started_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )

    ended_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )

    face_missing_count: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=0,
    )

    multiple_faces_count: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=0,
    )

    tab_switch_count: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=0,
    )

    window_minimized_count: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=0,
    )

    background_voice_count: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=0,
    )

    total_violations: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=0,
    )

    risk_score: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=0,
    )

    risk_status: Mapped[RiskStatus] = mapped_column(
        SqlEnum(
            RiskStatus,
            name="risk_status",
        ),
        nullable=False,
        default=RiskStatus.LOW,
    )

    calculated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )