from sqlalchemy import func
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.features.video.models.recording import Recording
from app.features.video.models.video_chunk import VideoChunk


class RecordingRepository:

    # Recording
    async def create_recording(
        self,
        db: AsyncSession,
        recording: Recording,
    ) -> Recording:

        db.add(recording)

        await db.commit()

        await db.refresh(recording)

        return recording

    async def get_recording_by_id(
        self,
        db: AsyncSession,
        recording_id: int,
    ) -> Recording | None:

        result = await db.execute(
            select(Recording).where(
                Recording.id == recording_id,
            )
        )

        return result.scalar_one_or_none()

    async def get_recording_by_interview_id(
        self,
        db: AsyncSession,
        interview_id: int,
    ) -> Recording | None:

        result = await db.execute(
            select(Recording).where(
                Recording.interview_id == interview_id,
            )
        )

        return result.scalar_one_or_none()

    async def update_recording(
        self,
        db: AsyncSession,
        recording: Recording,
    ) -> Recording:

        await db.commit()

        await db.refresh(recording)

        return recording

    # Video Chunks
    async def create_chunk(
        self,
        db: AsyncSession,
        chunk: VideoChunk,
    ) -> VideoChunk:

        db.add(chunk)

        await db.commit()

        await db.refresh(chunk)

        return chunk

    async def count_uploaded_chunks(
        self,
        db: AsyncSession,
        recording_id: int,
    ) -> int:

        result = await db.execute(
            select(func.count(VideoChunk.id)).where(
                VideoChunk.recording_id == recording_id
            )
        )

        return result.scalar_one()

    async def get_chunks_by_recording_id(
        self,
        db: AsyncSession,
        recording_id: int,
    ) -> list[VideoChunk]:

        result = await db.execute(
            select(VideoChunk)
            .where(
                VideoChunk.recording_id == recording_id,
            )
            .order_by(
                VideoChunk.chunk_number.asc(),
            )
        )

        return result.scalars().all()


recording_repository = RecordingRepository()