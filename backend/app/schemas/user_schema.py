from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime
from enum import Enum


class UserRole(str, Enum):
    USER = "user"
    ADMIN = "admin"


class UserBase(BaseModel):
    email: EmailStr
    phone: str
    name: str


class UserCreate(UserBase):
    password: str


class UserUpdate(BaseModel):
    name: Optional[str] = None
    phone: Optional[str] = None
    location: Optional[str] = None
    city: Optional[str] = None
    bio: Optional[str] = None
    profile_image: Optional[str] = None


class UserResponse(BaseModel):
    id: int
    email: str
    phone: str
    name: str
    role: UserRole

    location: Optional[str] = None
    city: Optional[str] = None
    profile_image: Optional[str] = None
    bio: Optional[str] = None

    is_active: bool
    is_verified: bool

    created_at: datetime

    class Config:
        from_attributes = True
