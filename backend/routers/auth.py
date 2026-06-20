from fastapi import APIRouter, Depends, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from database import get_db
from app.models.user import User
from app.schemas.token_schema import  Token , RefreshTokenRequest
from app.schemas.user_schema import UserCreate , UserResponse ,UserUpdate
from fastapi import status
from app.controller.auth_controller import register_user ,login_user ,refresh_user_token ,update_user_profile
from app.utils.auth import (
    get_current_active_user
)

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


@router.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED
)
def register(
    user: UserCreate,
    db: Session = Depends(get_db)
):
    return register_user(user, db)


@router.post(
    "/login",
    response_model=Token
)
def login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db)
):
    return login_user(
        email=form_data.username,
        password=form_data.password,
        db=db
    )

@router.post(
    "/refresh",
    response_model=Token
)
def refresh_token(
    token_data: RefreshTokenRequest,
    db: Session = Depends(get_db)
):
    return refresh_user_token(
        refresh_token=token_data.refresh_token,
        db=db
    )


@router.get("/me", response_model=UserResponse)
def get_current_user_info(current_user: User = Depends(get_current_active_user)):
    return current_user


@router.put(
    "/me",
    response_model=UserResponse
)
def update_current_user(
    user_update: UserUpdate,
    current_user: User = Depends(
        get_current_active_user
    ),
    db: Session = Depends(get_db)
):
    return update_user_profile(
        current_user=current_user,
        user_update=user_update,
        db=db
    )
