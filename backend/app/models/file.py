import uuid
import enum

from sqlalchemy import (
    Column,
    String,
    Integer,
    Boolean,
    DateTime,
    ForeignKey,
    Enum
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from database import Base


class StorageBackend(str, enum.Enum):
    LOCAL = "LOCAL"
    S3 = "S3"
    CLOUDINARY = "CLOUDINARY"


class FileType(str, enum.Enum):
    PRODUCT_IMAGE = "product_image"
    PROFILE_PHOTO = "profile_photo"
    PRIVATE_GALLERY = "private_gallery"

class File(Base):
    __tablename__ = "files"

    id = Column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
        index=True
    )

    file_name = Column(String, nullable=False)
    file_type = Column(Enum(FileType), nullable=False)

    storage_backend = Column(
        Enum(StorageBackend),
        default=StorageBackend.LOCAL,
        nullable=False
    )

    storage_key = Column(
        String,
        nullable=False,
        unique=True
    )

    file_size = Column(Integer)
    mime_type = Column(String)

    width = Column(Integer)
    height = Column(Integer)

    is_active = Column(
        Boolean,
        default=True
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    # Foreign Key
    uploaded_by = Column(
        Integer,
        ForeignKey("users.id")
    )

    # Relationships
    uploaded_by_user = relationship(
        "User",
        back_populates="uploaded_files"
    )

    product_images = relationship(
        "ProductImage",
        back_populates="file"
    )
