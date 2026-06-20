from fastapi import APIRouter, Depends, HTTPException, status, Query, UploadFile, File as UploadFileForm
from sqlalchemy.orm import Session
from typing import List, Optional
from database import get_db
from models import Product, ProductImage, Category, Wishlist
from app.models.file import File ,FileType
from app.models.user import User
from schemas import (
    ProductCreate,
    ProductUpdate,
    ProductResponse,
    ProductListResponse,
    ProductImageCreate,
    ProductImageResponse,
    WishlistCreate,
    WishlistResponse
)
from app.utils.auth import get_current_active_user
from cloudinary_config import cloudinary
import cloudinary.uploader
from ai_service import analyze_image_quality, generate_product_suggestions
from file_storage import save_file, generate_file_url, validate_image_size

router = APIRouter(prefix="/api/products", tags=["Products"])


@router.post("", response_model=ProductResponse, status_code=status.HTTP_201_CREATED)
def create_product(
    product: ProductCreate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    # Verify category exists
    category = db.query(Category).filter(Category.id == product.category_id).first()
    if not category:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Category not found"
        )
    
    # Create product
    db_product = Product(
        title=product.title,
        description=product.description,
        price=product.price,
        negotiable=product.negotiable,
        condition=product.condition,
        brand=product.brand,
        location=product.location,
        city=product.city,
        seller_id=current_user.id,
        category_id=product.category_id
    )
    db.add(db_product)
    db.commit()
    db.refresh(db_product)
    
    # Add images if provided
    if product.images:
        for idx, img_data in enumerate(product.images):
            db_image = ProductImage(
                image_url=img_data.image_url,
                public_id=img_data.public_id,
                is_primary=img_data.is_primary or idx == 0,
                order=idx,
                product_id=db_product.id
            )
            db.add(db_image)
        db.commit()
        db.refresh(db_product)
    
    return db_product


@router.get("", response_model=List[ProductListResponse])
def get_products(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    category_id: Optional[int] = None,
    city: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    condition: Optional[str] = None,
    search: Optional[str] = None,
    sort_by: Optional[str] = "created_at",
    sort_order: Optional[str] = "desc",
    db: Session = Depends(get_db)
):
    query = db.query(Product).filter(Product.status == "active")
    
    if category_id:
        query = query.filter(Product.category_id == category_id)
    
    if city:
        query = query.filter(Product.city.ilike(f"%{city}%"))
    
    if min_price:
        query = query.filter(Product.price >= min_price)
    
    if max_price:
        query = query.filter(Product.price <= max_price)
    
    if condition:
        query = query.filter(Product.condition == condition)
    
    if search:
        search_term = f"%{search}%"
        query = query.filter(
            (Product.title.ilike(search_term)) |
            (Product.description.ilike(search_term)) |
            (Product.brand.ilike(search_term))
        )
    
    # Sorting
    if sort_order == "desc":
        query = query.order_by(getattr(Product, sort_by).desc())
    else:
        query = query.order_by(getattr(Product, sort_by).asc())
    
    products = query.offset(skip).limit(limit).all()
    
    # Format response
    result = []
    for product in products:
        primary_image = None
        # Use primary_image_file_id if available
        if product.primary_image_file:
            primary_image = generate_file_url(product.primary_image_file.storage_key, product.primary_image_file.storage_backend)
        elif product.images:
            # Fallback to images relationship
            primary_img = next((img for img in product.images if img.is_primary), product.images[0])
            if primary_img.file:
                primary_image = generate_file_url(primary_img.file.storage_key, primary_img.file.storage_backend)
            else:
                # Fallback to old image_url for backward compatibility
                primary_image = primary_img.image_url
        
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


@router.get("/featured", response_model=List[ProductListResponse])
def get_featured_products(
    skip: int = Query(0, ge=0),
    limit: int = Query(10, ge=1, le=50),
    db: Session = Depends(get_db)
):
    products = db.query(Product).filter(
        Product.status == "active",
        Product.is_featured == True
    ).order_by(Product.created_at.desc()).offset(skip).limit(limit).all()
    
    result = []
    for product in products:
        primary_image = None
        # Use primary_image_file_id if available
        if product.primary_image_file:
            primary_image = generate_file_url(product.primary_image_file.storage_key, product.primary_image_file.storage_backend)
        elif product.images:
            # Fallback to images relationship
            primary_img = next((img for img in product.images if img.is_primary), product.images[0])
            if primary_img.file:
                primary_image = generate_file_url(primary_img.file.storage_key, primary_img.file.storage_backend)
            else:
                # Fallback to old image_url for backward compatibility
                primary_image = primary_img.image_url
        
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


@router.get("/{product_id}", response_model=ProductResponse)
def get_product(product_id: int, db: Session = Depends(get_db)):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )
    
    # Increment view count
    product.view_count += 1
    db.commit()
    
    # Generate URLs for images from file records
    for img in product.images:
        if img.file:
            img.image_url = generate_file_url(img.file.storage_key, img.file.storage_backend)
    
    return product


@router.put("/{product_id}", response_model=ProductResponse)
def update_product(
    product_id: int,
    product_update: ProductUpdate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )
    
    if product.seller_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to update this product"
        )
    
    for field, value in product_update.model_dump(exclude_unset=True).items():
        setattr(product, field, value)
    
    db.commit()
    db.refresh(product)
    return product


@router.delete("/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_product(
    product_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )
    
    if product.seller_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to delete this product"
        )
    
    db.delete(product)
    db.commit()
    return None


@router.post("/{product_id}/images", response_model=ProductImageResponse)
async def upload_product_image(
    product_id: int,
    file: UploadFile = UploadFileForm(...),
    is_primary: bool = False,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )
    
    if product.seller_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to upload images for this product"
        )
    
    # Read file content for validation
    file_content = await file.read()
    
    # Validate file size
    size_error = validate_image_size(file_content, max_size_mb=10)
    if size_error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=size_error
        )
    
    # Save file using new storage system
    try:
        public_url, storage_key, backend = await save_file(
            file_obj=file,
            file_name=file.filename,
            user_id=current_user.id,
            file_type=FileType.PRODUCT_IMAGE,
            content=file_content
        )
        
        # Analyze image quality
        quality_analysis = await analyze_image_quality(file_content)
        
        # Create file record
        db_file = File(
            file_name=file.filename,
            file_type=FileType.PRODUCT_IMAGE,
            storage_backend=backend,
            storage_key=storage_key,
            file_size=len(file_content),
            mime_type=file.content_type,
            uploaded_by=current_user.id
        )
        db.add(db_file)
        db.commit()
        db.refresh(db_file)
        
        # Create product image record with file reference
        db_image = ProductImage(
            file_id=db_file.id,
            image_url=public_url,  # Keep for backward compatibility
            public_id=str(db_file.id),  # Use file UUID as public_id
            is_primary=is_primary,
            order=len(product.images),
            product_id=product_id,
            quality_score=quality_analysis.get("quality_score"),
            is_blurry=quality_analysis.get("is_blurry", False),
            is_dark=quality_analysis.get("is_dark", False)
        )
        
        if is_primary:
            # Set other images to non-primary
            db.query(ProductImage).filter(
                ProductImage.product_id == product_id,
                ProductImage.is_primary == True
            ).update({"is_primary": False})
        
        db.add(db_image)
        db.commit()
        db.refresh(db_image)
        
        # Generate fresh URL for response
        fresh_url = generate_file_url(storage_key, backend)
        db_image.image_url = fresh_url
        
        # Set primary_image_file_id on product if this is primary image
        if is_primary:
            product.primary_image_file_id = db_file.id
            db.commit()
        
        db.commit()
        
        return db_image
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to upload image: {str(e)}"
        )


@router.post("/{product_id}/ai-suggestions")
async def get_ai_suggestions(
    product_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )
    
    if product.seller_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized"
        )
    
    if not product.images:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No images available for analysis"
        )
    
    primary_image = next((img for img in product.images if img.is_primary), product.images[0])
    suggestions = await generate_product_suggestions(
        primary_image.image_url,
        product.title,
        product.description
    )
    
    return suggestions


@router.post("/{product_id}/wishlist", response_model=WishlistResponse, status_code=status.HTTP_201_CREATED)
def add_to_wishlist(
    product_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )
    
    # Check if already in wishlist
    existing = db.query(Wishlist).filter(
        Wishlist.user_id == current_user.id,
        Wishlist.product_id == product_id
    ).first()
    
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Product already in wishlist"
        )
    
    wishlist_item = Wishlist(
        user_id=current_user.id,
        product_id=product_id
    )
    db.add(wishlist_item)
    db.commit()
    db.refresh(wishlist_item)
    
    return wishlist_item


@router.delete("/{product_id}/wishlist", status_code=status.HTTP_204_NO_CONTENT)
def remove_from_wishlist(
    product_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    wishlist_item = db.query(Wishlist).filter(
        Wishlist.user_id == current_user.id,
        Wishlist.product_id == product_id
    ).first()
    
    if not wishlist_item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not in wishlist"
        )
    
    db.delete(wishlist_item)
    db.commit()
    return None


@router.get("/wishlist", response_model=List[WishlistResponse])
def get_wishlist(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    wishlist_items = db.query(Wishlist).filter(
        Wishlist.user_id == current_user.id
    ).all()
    
    return wishlist_items
