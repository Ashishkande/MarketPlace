from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from database import get_db
from models import  Product
from app.models.user import User
from schemas import  ProductListResponse
from app.schemas.user_schema import UserResponse , UserUpdate
from app.utils.auth import get_current_active_user, get_current_admin_user

router = APIRouter(prefix="/api/users", tags=["Users"])


@router.get("/me", response_model=UserResponse)
def get_current_user_profile(current_user: User = Depends(get_current_active_user)):
    return current_user


@router.put("/me", response_model=UserResponse)
def update_current_user_profile(
    user_update: UserUpdate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    for field, value in user_update.model_dump(exclude_unset=True).items():
        if value is not None:
            setattr(current_user, field, value)
    
    db.commit()
    db.refresh(current_user)
    return current_user


@router.get("/me/listings", response_model=List[ProductListResponse])
def get_my_listings(
    skip: int = 0,
    limit: int = 20,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    products = db.query(Product).filter(
        Product.seller_id == current_user.id
    ).order_by(Product.created_at.desc()).offset(skip).limit(limit).all()
    
    result = []
    for product in products:
        primary_image = None
        if product.images:
            primary_image = next((img.image_url for img in product.images if img.is_primary), product.images[0].image_url)
        
        result.append(ProductListResponse(
            id=product.id,
            title=product.title,
            price=product.price,
            condition=product.condition,
            location=product.location,
            city=product.city,
            status=product.status,
            is_featured=product.is_featured,
            created_at=product.created_at,
            primary_image=primary_image,
            seller_name=product.seller.name,
            seller_location=product.seller.location
        ))
    
    return result


@router.get("/{user_id}", response_model=UserResponse)
def get_user_profile(user_id: int, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    return user


@router.get("/{user_id}/listings", response_model=List[ProductListResponse])
def get_user_listings(
    user_id: int,
    skip: int = 0,
    limit: int = 20,
    db: Session = Depends(get_db)
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    products = db.query(Product).filter(
        Product.seller_id == user_id,
        Product.status == "active"
    ).order_by(Product.created_at.desc()).offset(skip).limit(limit).all()
    
    result = []
    for product in products:
        primary_image = None
        if product.images:
            primary_image = next((img.image_url for img in product.images if img.is_primary), product.images[0].image_url)
        
        result.append(ProductListResponse(
            id=product.id,
            title=product.title,
            price=product.price,
            condition=product.condition,
            location=product.location,
            city=product.city,
            status=product.status,
            is_featured=product.is_featured,
            created_at=product.created_at,
            primary_image=primary_image,
            seller_name=product.seller.name,
            seller_location=product.seller.location
        ))
    
    return result


@router.get("", response_model=List[UserResponse])
def get_all_users(
    skip: int = 0,
    limit: int = 50,
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    users = db.query(User).offset(skip).limit(limit).all()
    return users


@router.put("/{user_id}/verify", response_model=UserResponse)
def verify_user(
    user_id: int,
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    user.is_verified = True
    db.commit()
    db.refresh(user)
    return user


@router.put("/{user_id}/deactivate", response_model=UserResponse)
def deactivate_user(
    user_id: int,
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    user.is_active = False
    db.commit()
    db.refresh(user)
    return user
