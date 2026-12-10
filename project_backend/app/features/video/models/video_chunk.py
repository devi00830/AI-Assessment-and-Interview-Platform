from datetime import datetime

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
from app.features.video.models.recording import UploadStatus


class VideoChunk(Base):
    __tablename__ = "video_chunks"

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        autoincrement=True,
    )

    recording_id: Mapped[int] = mapped_column(
        ForeignKey("video_recordings.id"),
        nullable=False,
    )

    chunk_number: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
    )

    chunk_s3_key: Mapped[str] = mapped_column(
        String,
        nullable=False,
    )

    duration_seconds: Mapped[int | None] = mapped_column(
        Integer,
        nullable=True,
    )

    file_size_bytes: Mapped[int | None] = mapped_column(
        BigInteger,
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

    uploaded_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )