from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List
from database import get_db
from models import  Product, Category, Report
from app.models.user import User
from schemas import UserResponse, ProductListResponse, ReportResponse
from app.utils.auth import get_current_admin_user

router = APIRouter(prefix="/api/admin", tags=["Admin"])


@router.get("/dashboard")
def get_admin_dashboard(
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    total_users = db.query(User).count()
    total_products = db.query(Product).count()
    active_products = db.query(Product).filter(Product.status == "active").count()
    total_categories = db.query(Category).filter(Category.is_active == True).count()
    pending_reports = db.query(Report).filter(Report.status == "pending").count()
    
    # Get recent activity
    recent_products = db.query(Product).order_by(Product.created_at.desc()).limit(5).all()
    recent_users = db.query(User).order_by(User.created_at.desc()).limit(5).all()
    
    return {
        "total_users": total_users,
        "total_products": total_products,
        "active_products": active_products,
        "total_categories": total_categories,
        "pending_reports": pending_reports,
        "recent_products": [
            {
                "id": p.id,
                "title": p.title,
                "price": p.price,
                "created_at": p.created_at
            } for p in recent_products
        ],
        "recent_users": [
            {
                "id": u.id,
                "name": u.name,
                "email": u.email,
                "created_at": u.created_at
            } for u in recent_users
        ]
    }


@router.get("/analytics")
def get_analytics(
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    # Products by category
    products_by_category = db.query(
        Category.name,
        func.count(Product.id).label("count")
    ).join(Product).group_by(Category.name).all()
    
    # Products by condition
    products_by_condition = db.query(
        Product.condition,
        func.count(Product.id).label("count")
    ).group_by(Product.condition).all()
    
    # Products by city
    products_by_city = db.query(
        Product.city,
        func.count(Product.id).label("count")
    ).group_by(Product.city).order_by(func.count(Product.id).desc()).limit(10).all()
    
    return {
        "products_by_category": [
            {"category": cat, "count": count} for cat, count in products_by_category
        ],
        "products_by_condition": [
            {"condition": cond, "count": count} for cond, count in products_by_condition
        ],
        "products_by_city": [
            {"city": city, "count": count} for city, count in products_by_city
        ]
    }


@router.get("/reports", response_model=List[ReportResponse])
def get_reports(
    skip: int = 0,
    limit: int = 50,
    status_filter: str = None,
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    query = db.query(Report)
    
    if status_filter:
        query = query.filter(Report.status == status_filter)
    
    reports = query.order_by(Report.created_at.desc()).offset(skip).limit(limit).all()
    return reports


@router.put("/reports/{report_id}/resolve")
def resolve_report(
    report_id: int,
    admin_notes: str,
    action: str,  # "remove_product", "warn_user", "dismiss"
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    report = db.query(Report).filter(Report.id == report_id).first()
    if not report:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Report not found"
        )
    
    report.status = "resolved"
    report.admin_notes = admin_notes
    
    # Take action based on report type
    if action == "remove_product" and report.product:
        report.product.status = "removed"
    elif action == "warn_user" and report.reporter:
        # Send warning notification to user
        pass
    
    db.commit()
    return {"status": "success"}


@router.get("/products/pending", response_model=List[ProductListResponse])
def get_pending_products(
    skip: int = 0,
    limit: int = 50,
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    products = db.query(Product).filter(
        Product.status == "pending"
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


@router.put("/products/{product_id}/feature")
def feature_product(
    product_id: int,
    is_featured: bool,
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )
    
    product.is_featured = is_featured
    db.commit()
    return {"status": "success"}
