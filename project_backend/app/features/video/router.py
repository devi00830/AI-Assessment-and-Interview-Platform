from fastapi import APIRouter, Depends, BackgroundTasks
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.features.auth.dependencies import get_current_user
from app.features.candidates.model import Candidate

from app.features.video.schemas import (
    InitiateRecordingResponse,
    UploadChunkRequest,
    UploadChunkResponse,
    CompleteRecordingRequest,
    CompleteRecordingResponse,
    RecordingStatusResponse,
    PlayRecordingResponse,
    PresignedUploadRequest,
    PresignedUploadResponse,
)

from app.features.video.services.recording_service import (
    recording_service,
)

from app.features.video.services.upload_service import (
    upload_service,
)

from app.features.video.services.merge_service import (
    merge_service,
)


router = APIRouter(
    prefix="/recordings",
    tags=["Recordings"],
)


@router.post(
    "/initiate/{interview_id}",
    response_model=InitiateRecordingResponse,
)
async def initiate_recording(
    interview_id: int,
    current_user: Candidate = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return await recording_service.initiate_recording(
        db=db,
        candidate=current_user,
        interview_id=interview_id,
    )


@router.get(
    "/interview/{interview_id}",
    response_model=PlayRecordingResponse,
)
async def get_interview_recording(
    interview_id: int,
    current_user: Candidate = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return await recording_service.get_recording_by_interview_id(
        db=db,
        candidate=current_user,
        interview_id=interview_id,
    )


@router.post(
    "/{recording_id}/presigned-upload",
    response_model=PresignedUploadResponse,
)
async def generate_presigned_upload(
    recording_id: int,
    data: PresignedUploadRequest,
    current_user: Candidate = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return await upload_service.generate_presigned_upload(
        db=db,
        candidate=current_user,
        recording_id=recording_id,
        chunk_number=data.chunk_number,
        content_type=data.content_type,
    )


@router.post(
    "/{recording_id}/chunks/{chunk_number}",
    response_model=UploadChunkResponse,
)
async def upload_chunk(
    recording_id: int,
    chunk_number: int,
    data: UploadChunkRequest,
    current_user: Candidate = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return await upload_service.upload_chunk(
        db=db,
        candidate=current_user,
        recording_id=recording_id,
        chunk_number=chunk_number,
        chunk_s3_key=data.chunk_s3_key,
        duration_seconds=data.duration_seconds,
        file_size_bytes=data.file_size_bytes,
    )


@router.patch(
    "/{recording_id}/complete",
    response_model=CompleteRecordingResponse,
)
async def complete_recording(
    recording_id: int,
    data: CompleteRecordingRequest,
    background_tasks: BackgroundTasks,
    current_user: Candidate = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    response = await recording_service.complete_recording(
        db=db,
        candidate=current_user,
        recording_id=recording_id,
        total_chunks=data.total_chunks,
    )

    background_tasks.add_task(
        merge_service.merge_recording,
        recording_id,
    )

    return response


@router.get(
    "/{recording_id}/status",
    response_model=RecordingStatusResponse,
)
async def get_recording_status(
    recording_id: int,
    current_user: Candidate = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return await recording_service.get_recording_status(
        db=db,
        candidate=current_user,
        recording_id=recording_id,
    )


@router.get(
    "/{recording_id}/play",
    response_model=PlayRecordingResponse,
)
async def play_recording(
    recording_id: int,
    current_user: Candidate = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return await recording_service.play_recording(
        db=db,
        candidate=current_user,
        recording_id=recording_id,
    )