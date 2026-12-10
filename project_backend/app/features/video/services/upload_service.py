from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.s3 import generate_upload_presigned_url
from app.features.candidates.model import Candidate
from app.features.video.models.recording import UploadStatus
from app.features.video.models.video_chunk import VideoChunk
from app.features.video.repositories.recording_repository import (
    recording_repository,
)


class UploadService:

    async def generate_presigned_upload(
        self,
        db: AsyncSession,
        candidate: Candidate,
        recording_id: int,
        chunk_number: int,
        content_type: str,
    ) -> dict:

        recording = await recording_repository.get_recording_by_id(
            db=db,
            recording_id=recording_id,
        )

        if recording is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Recording not found",
            )

        if recording.candidate_id != candidate.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You are not allowed to access this recording",
            )

        ALLOWED_VIDEO_TYPES = {
            "video/mp4": "mp4",
            "video/webm": "webm",
        }

        if content_type not in ALLOWED_VIDEO_TYPES:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Unsupported video format",
            )

        extension = ALLOWED_VIDEO_TYPES[content_type]

        chunk_s3_key = (
            f"recordings/{recording.id}/chunk_{chunk_number}.{extension}"
        )

        upload_url = generate_upload_presigned_url(
            s3_key=chunk_s3_key,
            content_type=content_type,
        )

        return {
            "upload_url": upload_url,
            "chunk_s3_key": chunk_s3_key,
        }

    async def upload_chunk(
        self,
        db: AsyncSession,
        candidate: Candidate,
        recording_id: int,
        chunk_number: int,
        chunk_s3_key: str,
        duration_seconds: int,
        file_size_bytes: int,
    ) -> dict:

        recording = await recording_repository.get_recording_by_id(
            db=db,
            recording_id=recording_id,
        )

        if recording is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Recording not found",
            )

        if recording.candidate_id != candidate.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You are not allowed to access this recording",
            )

        chunk = VideoChunk(
            recording_id=recording.id,
            chunk_number=chunk_number,
            chunk_s3_key=chunk_s3_key,
            duration_seconds=duration_seconds,
            file_size_bytes=file_size_bytes,
            upload_status=UploadStatus.COMPLETED,
        )

        await recording_repository.create_chunk(
            db=db,
            chunk=chunk,
        )

        return {
            "message": "Chunk uploaded successfully",
            "chunk_number": chunk_number,
        }


upload_service = UploadService()