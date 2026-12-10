import enum

from sqlalchemy import Enum, ForeignKey, Integer, Numeric, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.features.aptitude.model import Assessment, Difficulty


class TechnicalQuestionType(str, enum.Enum):
    MCQ = "MCQ"
    MULTI_SELECT = "MULTI_SELECT"
    SCENARIO_BASED = "SCENARIO_BASED"


class Technology(str, enum.Enum):
    JAVA = "JAVA"
    PYTHON = "PYTHON"
    SQL = "SQL"
    LINUX = "LINUX"
    FULL_STACK = "FULL_STACK"


class TechnicalAssessmentDetail(Base):
    __tablename__ = "technical_assessment_details"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    assessment_id: Mapped[int] = mapped_column(
        ForeignKey("assessments.id"), nullable=False, unique=True
    )
    selected_technology: Mapped[Technology] = mapped_column(
        Enum(Technology, name="technicaltechnology"), nullable=False
    )

    assessment: Mapped["Assessment"] = relationship()


class TechnicalQuestion(Base):
    __tablename__ = "technical_questions"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    technology: Mapped[Technology] = mapped_column(
        Enum(Technology, name="technicaltechnology"), nullable=False
    )
    question_type: Mapped[TechnicalQuestionType] = mapped_column(
        Enum(TechnicalQuestionType, name="technicalquestiontype"), nullable=False
    )
    # Reuses the existing database difficulty enum.
    difficulty: Mapped[Difficulty] = mapped_column(
        Enum(Difficulty, name="difficulty"), nullable=False
    )
    question: Mapped[str] = mapped_column(Text, nullable=False)
    option_a: Mapped[str | None] = mapped_column(Text, nullable=True)
    option_b: Mapped[str | None] = mapped_column(Text, nullable=True)
    option_c: Mapped[str | None] = mapped_column(Text, nullable=True)
    option_d: Mapped[str | None] = mapped_column(Text, nullable=True)
    correct_answer: Mapped[str] = mapped_column(Text, nullable=False)
    marks: Mapped[int] = mapped_column(Integer, nullable=False)

    assessments: Mapped[list["AssessmentTechnicalQuestion"]] = relationship(
        back_populates="question"
    )


class AssessmentTechnicalQuestion(Base):
    __tablename__ = "assessment_technical_questions"

    assessment_id: Mapped[int] = mapped_column(
        ForeignKey("assessments.id"), primary_key=True
    )
    question_id: Mapped[int] = mapped_column(
        ForeignKey("technical_questions.id"), primary_key=True
    )
    display_order: Mapped[int] = mapped_column(Integer, nullable=False)
    selected_answer: Mapped[str | None] = mapped_column(Text, nullable=True)
    obtained_marks: Mapped[float | None] = mapped_column(Numeric, nullable=True)

    assessment: Mapped["Assessment"] = relationship()
    question: Mapped["TechnicalQuestion"] = relationship(back_populates="assessments")
