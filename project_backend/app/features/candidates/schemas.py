from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr


class CandidateUpdate(BaseModel):
    full_name: str | None = None
    phone: str | None = None


class CandidateResponse(BaseModel):
    id: int
    full_name: str
    email: EmailStr
    phone: str | None
    resume_s3_key: str | None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)