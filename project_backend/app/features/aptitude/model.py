from datetime import datetime
import enum

from sqlalchemy import (
    DateTime,
    Enum,
    ForeignKey,
    Integer,
    Numeric,
    String,
    Text,
    func,
)

from sqlalchemy.orm import (
    Mapped,
    mapped_column,
    relationship,
)

from app.core.database import Base


# -------------------------------------------------
# ENUMS
# -------------------------------------------------

class AssessmentType(str, enum.Enum):
    APTITUDE = "APTITUDE"
    TECHNICAL = "TECHNICAL"
    CODING = "CODING"


class AssessmentStatus(str, enum.Enum):
    IN_PROGRESS = "IN_PROGRESS"
    COMPLETED = "COMPLETED"
    ABANDONED = "ABANDONED"


class AptitudeCategory(str, enum.Enum):
    QUANTITATIVE = "QUANTITATIVE"
    LOGICAL = "LOGICAL"
    VERBAL = "VERBAL"


class Difficulty(str, enum.Enum):
    EASY = "EASY"
    MEDIUM = "MEDIUM"
    HARD = "HARD"


# -------------------------------------------------
# ASSESSMENTS
# -------------------------------------------------

class Assessment(Base):
    __tablename__ = "assessments"

    id: Mapped[int] = mapped_column(
        primary_key=True,
        autoincrement=True,
    )

    candidate_id: Mapped[int] = mapped_column(
        ForeignKey("candidates.id"),
        nullable=False,
    )

    assessment_type: Mapped[AssessmentType] = mapped_column(
        Enum(AssessmentType),
        nullable=False,
    )

    status: Mapped[AssessmentStatus] = mapped_column(
        Enum(AssessmentStatus),
        nullable=False,
        default=AssessmentStatus.IN_PROGRESS,
    )

    started_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )

    ended_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )

    duration_seconds: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=1800,
    )

    total_score: Mapped[float | None] = mapped_column(
        Numeric(5, 2),
        nullable=True,
    )

    percentage: Mapped[float | None] = mapped_column(
        Numeric(5, 2),
        nullable=True,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
    )

    aptitude_questions: Mapped[list["AssessmentAptitudeQuestion"]] = relationship(
        back_populates="assessment",
        cascade="all, delete-orphan",
    )


# -------------------------------------------------
# QUESTION BANK
# -------------------------------------------------

class AptitudeQuestion(Base):
    __tablename__ = "aptitude_questions"

    id: Mapped[int] = mapped_column(
        primary_key=True,
        autoincrement=True,
    )

    category: Mapped[AptitudeCategory] = mapped_column(
        Enum(AptitudeCategory),
        nullable=False,
    )

    difficulty: Mapped[Difficulty] = mapped_column(
        Enum(Difficulty),
        nullable=False,
    )

    question: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )

    option_a: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )

    option_b: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )

    option_c: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )

    option_d: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )

    correct_option: Mapped[str] = mapped_column(
        String(1),
        nullable=False,
    )

    marks: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=1,
    )

    assessments: Mapped[list["AssessmentAptitudeQuestion"]] = relationship(
        back_populates="question",
    )


# -------------------------------------------------
# QUESTIONS ASSIGNED TO AN ASSESSMENT
# -------------------------------------------------

class AssessmentAptitudeQuestion(Base):
    __tablename__ = "assessment_aptitude_questions"

    assessment_id: Mapped[int] = mapped_column(
        ForeignKey("assessments.id"),
        primary_key=True,
    )

    question_id: Mapped[int] = mapped_column(
        ForeignKey("aptitude_questions.id"),
        primary_key=True,
    )

    display_order: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
    )

    selected_option: Mapped[str | None] = mapped_column(
        String(1),
        nullable=True,
    )

    obtained_marks: Mapped[float | None] = mapped_column(
        Numeric(5, 2),
        nullable=True,
    )

    assessment: Mapped["Assessment"] = relationship(
        back_populates="aptitude_questions",
    )

    question: Mapped["AptitudeQuestion"] = relationship(
        back_populates="assessments",
    )
