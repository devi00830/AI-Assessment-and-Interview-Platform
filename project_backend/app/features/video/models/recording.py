from datetime import datetime
from enum import Enum

from sqlalchemy import BigInteger
from sqlalchemy import DateTime
from sqlalchemy import Enum as SqlEnum
from sqlalchemy import ForeignKey
from sqlalchemy import Integer
from sqlalchemy import String
from sqlalchemy import func
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column

from app.core.database import Base


class UploadStatus(str, Enum):
    PENDING = "PENDING"
    UPLOADING = "UPLOADING"
    COMPLETED = "COMPLETED"
    FAILED = "FAILED"


class MergeStatus(str, Enum):
    PENDING = "PENDING"
    PROCESSING = "PROCESSING"
    COMPLETED = "COMPLETED"
    FAILED = "FAILED"


class Recording(Base):
    __tablename__ = "video_recordings"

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

    candidate_id: Mapped[int] = mapped_column(
        ForeignKey("candidates.id"),
        nullable=False,
    )

    video_s3_key: Mapped[str | None] = mapped_column(
        String,
        nullable=True,
    )

    duration_seconds: Mapped[int | None] = mapped_column(
        Integer,
        nullable=True,
    )

    file_size_bytes: Mapped[int | None] = mapped_column(
        BigInteger,
        nullable=True,
    )

    format: Mapped[str | None] = mapped_column(
        String(20),
        nullable=True,
    )

    total_chunks: Mapped[int | None] = mapped_column(
        Integer,
        nullable=True,
    )

    upload_status: Mapped[UploadStatus] = mapped_column(
        SqlEnum(
            UploadStatus,
            name="upload_status",
        ),
        nullable=False,
        default=UploadStatus.PENDING,
    )

    merge_status: Mapped[MergeStatus] = mapped_column(
        SqlEnum(
            MergeStatus,
            name="merge_status",
        ),
        nullable=False,
        default=MergeStatus.PENDING,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )

    uploaded_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )