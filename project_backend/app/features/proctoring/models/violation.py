from datetime import datetime

from sqlalchemy import DateTime
from sqlalchemy import Enum as SqlEnum
from sqlalchemy import ForeignKey
from sqlalchemy import Integer
from sqlalchemy import String
from sqlalchemy import func
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column

from app.core.database import Base

from app.features.proctoring.models.enums import (
    Severity,
    ViolationType,
)


class Violation(Base):
    __tablename__ = "violations"

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        autoincrement=True,
    )

    proctoring_id: Mapped[int] = mapped_column(
        ForeignKey("proctoring.id"),
        nullable=False,
    )

    violation_type: Mapped[ViolationType] = mapped_column(
        SqlEnum(
            ViolationType,
            name="violation_type",
        ),
        nullable=False,
    )

    severity: Mapped[Severity] = mapped_column(
        SqlEnum(
            Severity,
            name="severity",
        ),
        nullable=False,
    )

    description: Mapped[str | None] = mapped_column(
        String,
        nullable=True,
    )

    snapshot_s3_key: Mapped[str | None] = mapped_column(
        String(500),
        nullable=True,
    )

    occurred_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )