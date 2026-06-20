from celery import shared_task
from sqlalchemy.orm import Session
from database import SessionLocal
from models import User, Product, Notification
from datetime import datetime, timedelta
import logging

logger = logging.getLogger(__name__)


@shared_task(name="backend.tasks.cleanup_expired_tokens")
def cleanup_expired_tokens():
    """
    Clean up expired refresh tokens and inactive users
    """
    db = SessionLocal()
    try:
        # Mark users inactive if not verified after 7 days
        seven_days_ago = datetime.utcnow() - timedelta(days=7)
        unverified_users = db.query(User).filter(
            User.is_verified == False,
            User.created_at < seven_days_ago
        ).all()
        
        for user in unverified_users:
            user.is_active = False
            logger.info(f"Deactivated unverified user: {user.email}")
        
        db.commit()
        return {"cleaned": len(unverified_users)}
    except Exception as e:
        logger.error(f"Error cleaning up tokens: {e}")
        db.rollback()
        return {"error": str(e)}
    finally:
        db.close()


@shared_task(name="backend.tasks.send_daily_notifications")
def send_daily_notifications():
    """
    Send daily notifications to users about their listings and wishlist
    """
    db = SessionLocal()
    try:
        # Notify sellers about products with high views but no inquiries
        three_days_ago = datetime.utcnow() - timedelta(days=3)
        high_view_products = db.query(Product).filter(
            Product.status == "active",
            Product.created_at < three_days_ago,
            Product.view_count > 50,
            Product.inquiry_count == 0
        ).all()
        
        notifications_created = 0
        for product in high_view_products:
            notification = Notification(
                user_id=product.seller_id,
                title="High Views, No Inquiries",
                message=f"Your product '{product.title}' has {product.view_count} views but no inquiries yet. Consider updating your description or price.",
                type="product_alert",
                data={"product_id": product.id}
            )
            db.add(notification)
            notifications_created += 1
        
        db.commit()
        return {"notifications_created": notifications_created}
    except Exception as e:
        logger.error(f"Error sending daily notifications: {e}")
        db.rollback()
        return {"error": str(e)}
    finally:
        db.close()


@shared_task(name="backend.tasks.update_product_analytics")
def update_product_analytics():
    """
    Update product analytics and trending scores
    """
    db = SessionLocal()
    try:
        # Calculate trending score based on views, inquiries, and recency
        seven_days_ago = datetime.utcnow() - timedelta(days=7)
        recent_products = db.query(Product).filter(
            Product.status == "active",
            Product.created_at > seven_days_ago
        ).all()
        
        updated_count = 0
        for product in recent_products:
            # Simple trending algorithm
            days_since_creation = (datetime.utcnow() - product.created_at).days + 1
            trending_score = (product.view_count * 0.3 + product.inquiry_count * 0.7) / days_since_creation
            
            # Feature products with high trending scores
            if trending_score > 10 and not product.is_featured:
                product.is_featured = True
                updated_count += 1
        
        db.commit()
        return {"updated": updated_count}
    except Exception as e:
        logger.error(f"Error updating analytics: {e}")
        db.rollback()
        return {"error": str(e)}
    finally:
        db.close()


@shared_task(name="backend.tasks.process_image_upload")
def process_image_upload(image_id: int):
    """
    Process uploaded image - generate thumbnails, analyze quality
    """
    from ai_service import analyze_image_quality
    from models import ProductImage
    import io
    
    db = SessionLocal()
    try:
        image = db.query(ProductImage).filter(ProductImage.id == image_id).first()
        if not image:
            return {"error": "Image not found"}
        
        # Download image from Cloudinary (in production, you'd use the actual image data)
        # For now, we'll skip the actual download and just simulate processing
        logger.info(f"Processing image {image_id}")
        
        # In production, you would:
        # 1. Download the image
        # 2. Run quality analysis
        # 3. Generate thumbnails
        # 4. Update the database with results
        
        return {"status": "processed", "image_id": image_id}
    except Exception as e:
        logger.error(f"Error processing image: {e}")
        return {"error": str(e)}
    finally:
        db.close()


@shared_task(name="backend.tasks.send_welcome_email")
def send_welcome_email(user_id: int):
    """
    Send welcome email to new users
    """
    db = SessionLocal()
    try:
        user = db.query(User).filter(User.id == user_id).first()
        if not user:
            return {"error": "User not found"}
        
        # In production, integrate with email service like SendGrid, AWS SES, etc.
        logger.info(f"Sending welcome email to {user.email}")
        
        return {"status": "sent", "email": user.email}
    except Exception as e:
        logger.error(f"Error sending welcome email: {e}")
        return {"error": str(e)}
    finally:
        db.close()


@shared_task(name="backend.tasks.generate_ai_suggestions")
def generate_ai_suggestions(product_id: int):
    """
    Generate AI-powered suggestions for a product
    """
    from ai_service import generate_product_suggestions
    from models import Product, ProductImage
    
    db = SessionLocal()
    try:
        product = db.query(Product).filter(Product.id == product_id).first()
        if not product:
            return {"error": "Product not found"}
        
        # Get primary image
        primary_image = db.query(ProductImage).filter(
            ProductImage.product_id == product_id,
            ProductImage.is_primary == True
        ).first()
        
        if not primary_image:
            return {"error": "No primary image found"}
        
        # Generate suggestions
        suggestions = generate_product_suggestions(
            primary_image.image_url,
            product.title,
            product.description
        )
        
        # Update product with suggestions (optional)
        if suggestions.get("suggested_price"):
            product.suggested_price = suggestions["suggested_price"]
        
        db.commit()
        
        return {
            "status": "generated",
            "suggestions": suggestions
        }
    except Exception as e:
        logger.error(f"Error generating AI suggestions: {e}")
        return {"error": str(e)}
    finally:
        db.close()
