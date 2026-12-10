from datetime import datetime

from sqlalchemy import DateTime
from sqlalchemy import ForeignKey
from sqlalchemy import Integer
from sqlalchemy import Numeric
from sqlalchemy import Text
from sqlalchemy import JSON
from sqlalchemy import func
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column

from app.core.database import Base


class InterviewAnalytics(Base):
    __tablename__ = "interview_analytics"

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        autoincrement=True,
    )

    interview_id: Mapped[int] = mapped_column(
        ForeignKey("interviews.id"),
        nullable=False,
        unique=True,
    )

    technical_score: Mapped[float] = mapped_column(
        Numeric(5, 2),
        nullable=False,
    )

    communication_score: Mapped[float] = mapped_column(
        Numeric(5, 2),
        nullable=False,
    )

    confidence_score: Mapped[float] = mapped_column(
        Numeric(5, 2),
        nullable=False,
    )

    overall_score: Mapped[float] = mapped_column(
        Numeric(5, 2),
        nullable=False,
    )

    # Keep this temporarily for backward compatibility.
    feedback: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )

    # Structured AI feedback
    strengths: Mapped[list[str]] = mapped_column(
        JSON,
        nullable=False,
        default=list,
    )

    improvements: Mapped[list[str]] = mapped_column(
        JSON,
        nullable=False,
        default=list,
    )

    overall_assessment: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )

    generated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )