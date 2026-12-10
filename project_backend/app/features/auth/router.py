from fastapi import (
    APIRouter,
    Depends,
    File,
    Form,
    UploadFile,
    status,
)
from pydantic import EmailStr
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.features.auth.dependencies import get_current_user
from app.features.auth.schemas import (
    LoginRequest,
    ResumeResponse,
    TokenResponse,
)
from app.features.auth.service import auth_service
from app.features.candidates.model import Candidate
from app.features.candidates.schemas import CandidateResponse

router = APIRouter(
    prefix="/auth",
    tags=["Authentication"],
)


@router.post(
    "/signup",
    response_model=CandidateResponse,
    status_code=status.HTTP_201_CREATED,
)
async def signup(
    full_name: str = Form(...),
    email: EmailStr = Form(...),
    phone: str = Form(...),
    password: str = Form(...),
    resume: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
):
    return await auth_service.signup(
        db=db,
        full_name=full_name,
        email=email,
        phone=phone,
        password=password,
        resume=resume,
    )


@router.post(
    "/login",
    response_model=TokenResponse,
)
async def login(
    data: LoginRequest,
    db: AsyncSession = Depends(get_db),
):
    return await auth_service.login(
        db,
        data,
    )


@router.get(
    "/me",
    response_model=CandidateResponse,
)
async def get_me(
    current_user: Candidate = Depends(get_current_user),
):
    return current_user


@router.put(
    "/profile",
    response_model=CandidateResponse,
)
async def update_profile(
    full_name: str | None = Form(None),
    phone: str | None = Form(None),
    resume: UploadFile | None = File(None),
    current_user: Candidate = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return await auth_service.update_profile(
        db=db,
        candidate=current_user,
        full_name=full_name,
        phone=phone,
        resume=resume,
    )


@router.get(
    "/resume",
    response_model=ResumeResponse,
)
async def get_resume(
    current_user: Candidate = Depends(get_current_user),
):
    return await auth_service.get_resume(
        candidate=current_user,
    )

@router.delete(
    "/profile",
    status_code=status.HTTP_204_NO_CONTENT,
)
async def delete_profile(
    current_user: Candidate = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    await auth_service.delete_profile(
        db=db,
        candidate=current_user,
    )