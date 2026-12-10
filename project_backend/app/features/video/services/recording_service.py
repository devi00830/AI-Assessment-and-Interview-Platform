from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.s3 import generate_presigned_url
from app.features.candidates.model import Candidate
from app.features.interviews.repositories.interview_repository import (
    interview_repository,
)
from app.features.video.models.recording import (
    Recording,
    UploadStatus,
    MergeStatus,
)
from app.features.video.repositories.recording_repository import (
    recording_repository,
)


class RecordingService:

    async def initiate_recording(
        self,
        db: AsyncSession,
        candidate: Candidate,
        interview_id: int,
    ) -> dict:

        interview = await interview_repository.get_by_id(
            db=db,
            interview_id=interview_id,
        )

        if interview is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Interview not found",
            )

        if interview.candidate_id != candidate.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You are not allowed to access this interview",
            )

        recording = Recording(
            interview_id=interview.id,
            candidate_id=candidate.id,
            upload_status=UploadStatus.PENDING,
            merge_status=MergeStatus.PENDING,
        )

        recording = await recording_repository.create_recording(
            db=db,
            recording=recording,
        )

        return {
            "recording_id": recording.id,
            "upload_status": recording.upload_status,
        }

    async def complete_recording(
        self,
        db: AsyncSession,
        candidate: Candidate,
        recording_id: int,
        total_chunks: int,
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

        recording.total_chunks = total_chunks
        recording.upload_status = UploadStatus.COMPLETED
        recording.merge_status = MergeStatus.PENDING

        await recording_repository.update_recording(
            db=db,
            recording=recording,
        )

        return {
            "message": "Recording upload completed. Merge started."
        }

    async def get_recording_status(
        self,
        db: AsyncSession,
        candidate: Candidate,
        recording_id: int,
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

        return {
            "recording_id": recording.id,
            "upload_status": recording.upload_status,
            "merge_status": recording.merge_status,
            "total_chunks": recording.total_chunks,
        }

    async def play_recording(
        self,
        db: AsyncSession,
        candidate: Candidate,
        recording_id: int,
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

        if recording.video_s3_key is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Final video is not available yet",
            )

        video_url = generate_presigned_url(
            s3_key=recording.video_s3_key,
        )

        return {
            "video_url": video_url,
        }

    async def get_recording_by_interview_id(
        self,
        db: AsyncSession,
        candidate: Candidate,
        interview_id: int,
    ) -> dict:

        recording = await recording_repository.get_recording_by_interview_id(
            db=db,
            interview_id=interview_id,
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

        if recording.video_s3_key is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Final video is not available yet",
            )

        video_url = generate_presigned_url(
            s3_key=recording.video_s3_key,
        )

        return {
            "recording_id": recording.id,
            "video_url": video_url,
        }


recording_service = RecordingService()