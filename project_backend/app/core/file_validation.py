from fastapi import (
    HTTPException,
    UploadFile,
    status,
)


def validate_file(
    file: UploadFile,
    allowed_types: set[str],
    max_size_mb: int,
) -> None:
    """
    Validate uploaded file type and size.
    """

    # Validate file type
    if file.content_type not in allowed_types:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid file type. Allowed types: {', '.join(allowed_types)}",
        )

    # Convert MB to bytes
    max_size_bytes = max_size_mb * 1024 * 1024

    # Calculate file size
    file.file.seek(0, 2)
    file_size = file.file.tell()
    file.file.seek(0)

    # Validate file size
    if file_size > max_size_bytes:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"File size must not exceed {max_size_mb} MB.",
        )