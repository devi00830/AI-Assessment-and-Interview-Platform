from datetime import datetime

from pydantic import BaseModel, ConfigDict


class InitiateRecordingResponse(BaseModel):
    recording_id: int
    upload_status: str

    model_config = ConfigDict(
        from_attributes=True,
    )


class UploadChunkResponse(BaseModel):
    message: str
    chunk_number: int


class CompleteRecordingRequest(BaseModel):
    total_chunks: int


class CompleteRecordingResponse(BaseModel):
    message: str

class RecordingStatusResponse(BaseModel):
    recording_id: int
    upload_status: str
    merge_status: str
    total_chunks: int | None

    model_config = ConfigDict(
        from_attributes=True,
    )

class PlayRecordingResponse(BaseModel):
    video_url: str

class UploadChunkRequest(BaseModel):
    chunk_s3_key: str
    duration_seconds: int
    file_size_bytes: int

class UploadChunkResponse(BaseModel):
    message: str
    chunk_number: int

class CompleteRecordingRequest(BaseModel):
    total_chunks: int

class CompleteRecordingResponse(BaseModel):
    message: str

class RecordingStatusResponse(BaseModel):
    recording_id: int
    upload_status: str
    merge_status: str
    total_chunks: int | None

    model_config = ConfigDict(
        from_attributes=True,
    )

class PlayRecordingResponse(BaseModel):
    video_url: str

class PresignedUploadRequest(BaseModel):
    chunk_number: int
    content_type: str

class PresignedUploadResponse(BaseModel):
    upload_url: str
    chunk_s3_key: str