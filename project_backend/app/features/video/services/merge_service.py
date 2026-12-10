import os
import tempfile
import subprocess

from fastapi import HTTPException, status

from app.core.database import AsyncSessionLocal
from app.core.s3 import (
    download_file,
    upload_local_file,
    delete_files,
)
from app.features.video.models.recording import MergeStatus
from app.features.video.repositories.recording_repository import (
    recording_repository,
)


class MergeService:

    async def merge_recording(
        self,
        recording_id: int,
    ) -> dict:

        async with AsyncSessionLocal() as db:

            recording = await recording_repository.get_recording_by_id(
                db=db,
                recording_id=recording_id,
            )

            if recording is None:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Recording not found",
                )

            recording.merge_status = MergeStatus.PROCESSING

            await recording_repository.update_recording(
                db=db,
                recording=recording,
            )

            try:

                chunks = await recording_repository.get_chunks_by_recording_id(
                    db=db,
                    recording_id=recording.id,
                )

                chunks.sort(key=lambda chunk: chunk.chunk_number)

                if len(chunks) != recording.total_chunks:
                    raise HTTPException(
                        status_code=status.HTTP_400_BAD_REQUEST,
                        detail="Some chunks are missing.",
                    )

                with tempfile.TemporaryDirectory() as temp_dir:

                    # --------------------------------------------------
                    # 1. Download all chunks from S3
                    # --------------------------------------------------

                    local_chunk_paths = []

                    for chunk in chunks:

                        local_path = os.path.join(
                            temp_dir,
                            f"chunk_{chunk.chunk_number}.webm",
                        )

                        download_file(
                            s3_key=chunk.chunk_s3_key,
                            local_path=local_path,
                        )

                        local_chunk_paths.append(local_path)

                    list_file = os.path.join(
                        temp_dir,
                        "combined.webm",
                    )

                    with open(
                        list_file,
                        "w",
                        encoding="utf-8",
                    ) as file:

                        for path in local_chunk_paths:
                            file.write(
                                f"file '{path}'\n"
                            )

                    output_file = os.path.join(
                        temp_dir,
                        "final.mp4",
                    )

                    subprocess.run(
                        [
                            "ffmpeg",
                            "-y",
                            "-f",
                            "concat",
                            "-safe",
                            "0",
                            "-i",
                            list_file,
                            "-c:v",
                            "libx264",
                            "-c:a",
                            "aac",
                            "-movflags",
                            "+faststart",
                            output_file,
                        ],
                        check=True,
                    )

                    # --------------------------------------------------
                    # 4. Upload final MP4 to S3
                    # --------------------------------------------------

                    # 4. Upload final MP4 to S3
                    final_s3_key = (
                        f"recordings/{recording.id}/final.mp4"
                    )

                    upload_local_file(
                        local_path=output_file,
                        s3_key=final_s3_key,
                    )

                    # --------------------------------------------------
                    # 5. Update recording
                    # --------------------------------------------------

                    # 5. Update recording
                    recording.video_s3_key = final_s3_key
                    recording.merge_status = MergeStatus.COMPLETED

                    await recording_repository.update_recording(
                        db=db,
                        recording=recording,
                    )

                    # --------------------------------------------------
                    # 6. Delete individual chunks
                    # --------------------------------------------------

                    # 6. Delete individual chunks
                    delete_files(
                        [
                            chunk.chunk_s3_key
                            for chunk in chunks
                        ]
                    )

                    return {
                        "message": "Video merged successfully.",
                        "video_s3_key": final_s3_key,
                    }

            except Exception as error:

                recording.merge_status = MergeStatus.FAILED

                await recording_repository.update_recording(
                    db=db,
                    recording=recording,
                )

                print(f"Merge failed: {error}")

                raise


merge_service = MergeService()