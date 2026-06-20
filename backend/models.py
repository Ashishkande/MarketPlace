from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Text, Boolean, Enum, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from sqlalchemy.dialects.postgresql import UUID
from database import Base
import enum

class ProductCondition(str, enum.Enum):
    NEW = "new"
    LIKE_NEW = "like_new"
    GOOD = "good"
    FAIR = "fair"
    POOR = "poor"


class ListingStatus(str, enum.Enum):
    ACTIVE = "active"
    SOLD = "sold"
    PENDING = "pending"
    REMOVED = "removed"


# class File(Base):
#     __tablename__ = "files"
    
#     id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
#     file_name = Column(String, nullable=False)
#     file_type = Column(Enum(FileType), nullable=False)
#     storage_backend = Column(Enum(StorageBackend), default=StorageBackend.LOCAL, nullable=False)
#     storage_key = Column(String, nullable=False, unique=True)
#     file_size = Column(Integer)
#     mime_type = Column(String)
#     width = Column(Integer)
#     height = Column(Integer)
#     is_active = Column(Boolean, default=True)
#     created_at = Column(DateTime(timezone=True), server_default=func.now())
    
#     # Foreign Keys
#     uploaded_by = Column(Integer, ForeignKey("users.id"))
    
#     # Relationships
#     product_images = relationship("ProductImage", back_populates="file")
#     uploaded_by_user = relationship("User", back_populates="uploaded_files")


# class User(Base):
#     __tablename__ = "users"
    
#     id = Column(Integer, primary_key=True, index=True)
#     email = Column(String, unique=True, index=True, nullable=False)
#     phone = Column(String, unique=True, index=True, nullable=False)
#     name = Column(String, nullable=False)
#     hashed_password = Column(String, nullable=False)
#     role = Column(Enum(UserRole), default=UserRole.USER, nullable=False)
#     location = Column(String)
#     city = Column(String)
#     profile_image = Column(String)
#     bio = Column(Text)
#     is_active = Column(Boolean, default=True)
#     is_verified = Column(Boolean, default=False)
#     created_at = Column(DateTime(timezone=True), server_default=func.now())
#     updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
#     # Relationships
#     products = relationship("Product", back_populates="seller", cascade="all, delete-orphan")
#     wishlist_items = relationship("Wishlist", back_populates="user", cascade="all, delete-orphan")
#     sent_messages = relationship("Message", foreign_keys="Message.sender_id", back_populates="sender")
#     received_messages = relationship("Message", foreign_keys="Message.receiver_id", back_populates="receiver")
#     notifications = relationship("Notification", back_populates="user", cascade="all, delete-orphan")
#     reports = relationship("Report", back_populates="reporter", cascade="all, delete-orphan")
#     uploaded_files = relationship("File", back_populates="uploaded_by_user")


class Category(Base):
    __tablename__ = "categories"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, nullable=False)
    slug = Column(String, unique=True, nullable=False)
    description = Column(Text)
    icon = Column(String)
    parent_id = Column(Integer, ForeignKey("categories.id"))
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    products = relationship("Product", back_populates="category")
    parent = relationship("Category", remote_side=[id])
    children = relationship("Category")


class Product(Base):
    __tablename__ = "products"
    
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False, index=True)
    description = Column(Text, nullable=False)
    price = Column(Float, nullable=False)
    negotiable = Column(Boolean, default=True)
    condition = Column(Enum(ProductCondition), nullable=False)
    brand = Column(String)
    location = Column(String, nullable=False)
    city = Column(String, nullable=False)
    latitude = Column(Float)
    longitude = Column(Float)
    status = Column(Enum(ListingStatus), default=ListingStatus.ACTIVE, nullable=False)
    view_count = Column(Integer, default=0)
    inquiry_count = Column(Integer, default=0)
    is_featured = Column(Boolean, default=False)
    ai_generated_title = Column(Boolean, default=False)
    ai_generated_description = Column(Boolean, default=False)
    suggested_price = Column(Float)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Foreign Keys
    seller_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    category_id = Column(Integer, ForeignKey("categories.id"), nullable=False)
    primary_image_file_id = Column(UUID(as_uuid=True), ForeignKey("files.id"), nullable=True)
    
    # Relationships
    seller = relationship("User", back_populates="products")
    category = relationship("Category", back_populates="products")
    images = relationship("ProductImage", back_populates="product", cascade="all, delete-orphan")
    wishlist_items = relationship("Wishlist", back_populates="product", cascade="all, delete-orphan")
    conversations = relationship("Conversation", back_populates="product", cascade="all, delete-orphan")
    reports = relationship("Report", back_populates="product", cascade="all, delete-orphan")
    primary_image_file = relationship("File", foreign_keys=[primary_image_file_id])


class ProductImage(Base):
    __tablename__ = "product_images"
    
    id = Column(Integer, primary_key=True, index=True)
    file_id = Column(UUID(as_uuid=True), ForeignKey("files.id"), nullable=False)
    image_url = Column(String)  # Kept for backward compatibility, will be deprecated
    public_id = Column(String)
    is_primary = Column(Boolean, default=False)
    order = Column(Integer, default=0)
    quality_score = Column(Float)
    is_blurry = Column(Boolean, default=False)
    is_dark = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Foreign Keys
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    
    # Relationships
    product = relationship("Product", back_populates="images")
    file = relationship("File", back_populates="product_images")


class Wishlist(Base):
    __tablename__ = "wishlists"
    
    id = Column(Integer, primary_key=True, index=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Foreign Keys
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    
    # Relationships
    user = relationship("User", back_populates="wishlist_items")
    product = relationship("Product", back_populates="wishlist_items")


class Conversation(Base):
    __tablename__ = "conversations"
    
    id = Column(Integer, primary_key=True, index=True)
    is_active = Column(Boolean, default=True)
    last_message_at = Column(DateTime(timezone=True))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Foreign Keys
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    buyer_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    seller_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    
    # Relationships
    product = relationship("Product", back_populates="conversations")
    buyer = relationship("User", foreign_keys=[buyer_id])
    seller = relationship("User", foreign_keys=[seller_id])
    messages = relationship("Message", back_populates="conversation", cascade="all, delete-orphan")


class Message(Base):
    __tablename__ = "messages"
    
    id = Column(Integer, primary_key=True, index=True)
    content = Column(Text, nullable=False)
    is_read = Column(Boolean, default=False)
    read_at = Column(DateTime(timezone=True))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Foreign Keys
    conversation_id = Column(Integer, ForeignKey("conversations.id"), nullable=False)
    sender_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    receiver_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    
    # Relationships
    conversation = relationship("Conversation", back_populates="messages")
    sender = relationship("User", foreign_keys=[sender_id], back_populates="sent_messages")
    receiver = relationship("User", foreign_keys=[receiver_id], back_populates="received_messages")


class Notification(Base):
    __tablename__ = "notifications"
    
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    message = Column(Text, nullable=False)
    type = Column(String, nullable=False)
    is_read = Column(Boolean, default=False)
    data = Column(JSON)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Foreign Keys
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    
    # Relationships
    user = relationship("User", back_populates="notifications")


class Report(Base):
    __tablename__ = "reports"
    
    id = Column(Integer, primary_key=True, index=True)
    reason = Column(String, nullable=False)
    description = Column(Text)
    status = Column(String, default="pending")
    admin_notes = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    resolved_at = Column(DateTime(timezone=True))
    
    # Foreign Keys
    reporter_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    product_id = Column(Integer, ForeignKey("products.id"))
    
    # Relationships
    reporter = relationship("User", back_populates="reports")
    product = relationship("Product", back_populates="reports")


class UserActivity(Base):
    __tablename__ = "user_activities"
    
    id = Column(Integer, primary_key=True, index=True)
    action = Column(String, nullable=False)
    resource_type = Column(String)
    resource_id = Column(Integer)
    activity_metadata = Column(JSON)
    ip_address = Column(String)
    user_agent = Column(String)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Foreign Keys
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
