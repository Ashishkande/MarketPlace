from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime
from enum import Enum


class UserRole(str, Enum):
    USER = "user"
    ADMIN = "admin"


class ProductCondition(str, Enum):
    NEW = "new"
    LIKE_NEW = "like_new"
    GOOD = "good"
    FAIR = "fair"
    POOR = "poor"


class ListingStatus(str, Enum):
    ACTIVE = "active"
    SOLD = "sold"
    PENDING = "pending"
    REMOVED = "removed"


# User Schemas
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
    location: Optional[str]
    city: Optional[str]
    profile_image: Optional[str]
    bio: Optional[str]
    is_active: bool
    is_verified: bool
    created_at: datetime
    
    class Config:
        from_attributes = True


# # Auth Schemas
# class Token(BaseModel):
#     access_token: str
#     refresh_token: str
#     token_type: str = "bearer"
#     user: UserResponse


# class TokenData(BaseModel):
#     email: Optional[str] = None
#     user_id: Optional[int] = None


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


# class RefreshTokenRequest(BaseModel):
#     refresh_token: str


# Category Schemas
class CategoryBase(BaseModel):
    name: str
    slug: str
    description: Optional[str] = None
    icon: Optional[str] = None
    parent_id: Optional[int] = None


class CategoryCreate(CategoryBase):
    pass


class CategoryResponse(CategoryBase):
    id: int
    is_active: bool
    created_at: datetime
    
    class Config:
        from_attributes = True


# Product Schemas
class ProductImageBase(BaseModel):
    image_url: str
    public_id: Optional[str] = None
    is_primary: bool = False
    order: int = 0


class ProductImageCreate(ProductImageBase):
    pass


class ProductImageResponse(ProductImageBase):
    id: int
    quality_score: Optional[float] = None
    is_blurry: bool = False
    is_dark: bool = False
    created_at: datetime
    
    class Config:
        from_attributes = True


class ProductBase(BaseModel):
    title: str
    description: str
    price: float
    negotiable: bool = True
    condition: ProductCondition
    brand: Optional[str] = None
    location: str
    city: str
    category_id: int


class ProductCreate(ProductBase):
    images: List[ProductImageCreate] = []


class ProductUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = None
    negotiable: Optional[bool] = None
    condition: Optional[ProductCondition] = None
    brand: Optional[str] = None
    location: Optional[str] = None
    city: Optional[str] = None
    status: Optional[ListingStatus] = None
    category_id: Optional[int] = None


class ProductResponse(ProductBase):
    id: int
    status: ListingStatus
    view_count: int
    inquiry_count: int
    is_featured: bool
    seller_id: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    images: List[ProductImageResponse] = []
    seller: UserResponse
    category: CategoryResponse
    
    class Config:
        from_attributes = True


class ProductListResponse(BaseModel):
    id: int
    title: str
    price: float
    condition: ProductCondition
    location: str
    city: str
    status: ListingStatus
    is_featured: bool
    created_at: datetime
    primary_image: Optional[str] = None
    seller_name: str
    seller_location: Optional[str] = None
    
    class Config:
        from_attributes = True


# Wishlist Schemas
class WishlistCreate(BaseModel):
    product_id: int


class WishlistResponse(BaseModel):
    id: int
    product: ProductResponse
    created_at: datetime
    
    class Config:
        from_attributes = True


# Message Schemas
class MessageCreate(BaseModel):
    content: str
    receiver_id: int
    product_id: int


class MessageResponse(BaseModel):
    id: int
    content: str
    is_read: bool
    created_at: datetime
    sender_id: int
    receiver_id: int
    
    class Config:
        from_attributes = True


class ConversationResponse(BaseModel):
    id: int
    product: ProductResponse
    buyer: UserResponse
    seller: UserResponse
    is_active: bool
    last_message_at: Optional[datetime] = None
    created_at: datetime
    
    class Config:
        from_attributes = True


# Notification Schemas
class NotificationResponse(BaseModel):
    id: int
    title: str
    message: str
    type: str
    is_read: bool
    data: Optional[dict] = None
    created_at: datetime
    
    class Config:
        from_attributes = True


# Report Schemas
class ReportCreate(BaseModel):
    product_id: int
    reason: str
    description: Optional[str] = None


class ReportResponse(BaseModel):
    id: int
    reason: str
    description: Optional[str] = None
    status: str
    created_at: datetime
    
    class Config:
        from_attributes = True


# AI Schemas
class AIImageAnalysis(BaseModel):
    is_blurry: bool
    is_dark: bool
    quality_score: float
    suggested_title: Optional[str] = None
    suggested_description: Optional[str] = None
    suggested_category: Optional[str] = None
    suggested_price: Optional[float] = None


class AIProductSuggestions(BaseModel):
    title: str
    description: str
    category: str
    suggested_price: float
