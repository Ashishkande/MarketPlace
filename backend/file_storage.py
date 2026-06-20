import os
import time
import random
import aiofiles
import boto3
from botocore.exceptions import ClientError
from typing import Tuple, Optional
from config import settings
from app.models.file import FileType, StorageBackend


# Storage configuration
STORAGE_BACKEND = os.getenv("STORAGE_BACKEND", "LOCAL")
UPLOAD_DIR = os.getenv("UPLOAD_DIR", "uploads")
BASE_URL = os.getenv("BASE_URL", "http://localhost:8000")

# S3 settings
AWS_S3_BUCKET_NAME = os.getenv("AWS_S3_BUCKET_NAME")
AWS_ACCESS_KEY_ID = os.getenv("AWS_ACCESS_KEY_ID")
AWS_SECRET_ACCESS_KEY = os.getenv("AWS_SECRET_ACCESS_KEY")
AWS_S3_REGION = os.getenv("AWS_S3_REGION", "us-east-1")


def get_s3_client():
    """Get S3 client instance."""
    if not all([AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_S3_BUCKET_NAME]):
        raise ValueError("S3 credentials not configured")
    
    return boto3.client(
        "s3",
        region_name=AWS_S3_REGION,
        aws_access_key_id=AWS_ACCESS_KEY_ID,
        aws_secret_access_key=AWS_SECRET_ACCESS_KEY,
    )


async def save_file(
    file_obj,
    file_name: str,
    user_id: int,
    file_type: FileType = FileType.PRODUCT_IMAGE,
    content: bytes = None
) -> Tuple[str, str, StorageBackend]:
    """
    Save uploaded file to LOCAL or S3 based on STORAGE_BACKEND.
    
    Args:
        file_obj: UploadFile object or file-like object
        file_name: Original file name
        user_id: User ID who is uploading the file
        file_type: Type of file (product_image, profile_photo, private_gallery)
        content: Optional bytes content (if already read)
    
    Returns:
        Tuple of (public_url, storage_key, backend)
    """
    try:
        ext = os.path.splitext(file_name)[-1].lower().lstrip(".")
        
        allowed_images = ["jpg", "jpeg", "png", "webp", "gif"]
        allowed_audio = ["mp3", "wav", "m4a"]
        
        if ext not in allowed_images + allowed_audio:
            raise ValueError(f"Invalid file type: {ext}")
        
        if content is None:
            content = await file_obj.read()
        
        timestamp = int(time.time() * 1000)  # milliseconds
        random_part = random.randint(1000, 9999)
        
        storage_key = f"{file_type.value}/{user_id}/{timestamp}_{random_part}.{ext}"
        
        if STORAGE_BACKEND == "LOCAL":
            # Local save: use os.path.join for actual filesystem path
            dir_path = os.path.join(UPLOAD_DIR, file_type.value, str(user_id))
            os.makedirs(dir_path, exist_ok=True)
            file_path = os.path.join(dir_path, f"{timestamp}_{random_part}.{ext}")
            
            async with aiofiles.open(file_path, "wb") as out_file:
                await out_file.write(content)
            
            public_url = f"{BASE_URL}/{file_type.value}/{user_id}/{timestamp}_{random_part}.{ext}"
            return public_url, storage_key, StorageBackend.LOCAL
        
        elif STORAGE_BACKEND == "S3":
            s3_client = get_s3_client()
            
            content_type = (
                "image/jpeg" if ext in ["jpg", "jpeg"]
                else f"image/{ext}" if ext in ["png", "webp", "gif"]
                else "audio/mpeg" if ext == "mp3"
                else "audio/wav" if ext == "wav"
                else "audio/mp4" if ext == "m4a"
                else "application/octet-stream"
            )
            
            s3_client.put_object(
                Bucket=AWS_S3_BUCKET_NAME,
                Key=storage_key,
                Body=content,
                ContentType=content_type
            )
            
            public_url = s3_client.generate_presigned_url(
                "get_object",
                Params={"Bucket": AWS_S3_BUCKET_NAME, "Key": storage_key},
                ExpiresIn=3600
            )
            return public_url, storage_key, StorageBackend.S3
        
        else:
            raise ValueError(f"Unsupported storage backend: {STORAGE_BACKEND}")
    
    except Exception as e:
        raise RuntimeError(f"Failed to save file: {str(e)}")


def generate_file_url(storage_key: str, backend: StorageBackend) -> Optional[str]:
    """
    Generate fetch URL for an existing file.
    
    Args:
        storage_key: The storage key of the file
        backend: Storage backend (LOCAL or S3)
    
    Returns:
        Public URL for the file
    """
    try:
        if backend == StorageBackend.LOCAL:
            return f"{BASE_URL}/uploads/{storage_key}"
        
        elif backend == StorageBackend.S3:
            s3_client = get_s3_client()
            
            return s3_client.generate_presigned_url(
                "get_object",
                Params={"Bucket": AWS_S3_BUCKET_NAME, "Key": storage_key},
                ExpiresIn=3600
            )
        
        return None
    
    except Exception as e:
        print(f"Error generating file URL: {str(e)}")
        return None


async def delete_file(storage_key: str, backend: StorageBackend) -> bool:
    """
    Delete a file from storage.
    
    Args:
        storage_key: The storage key of the file
        backend: Storage backend (LOCAL or S3)
    
    Returns:
        True if successful, False otherwise
    """
    try:
        if backend == StorageBackend.LOCAL:
            file_path = os.path.join(UPLOAD_DIR, storage_key)
            if os.path.exists(file_path):
                os.remove(file_path)
                return True
        
        elif backend == StorageBackend.S3:
            s3_client = get_s3_client()
            s3_client.delete_object(
                Bucket=AWS_S3_BUCKET_NAME,
                Key=storage_key
            )
            return True
        
        return False
    
    except Exception as e:
        print(f"Error deleting file: {str(e)}")
        return False


def get_file_size(content: bytes) -> int:
    """Get file size in bytes."""
    return len(content)


def validate_image_size(content: bytes, max_size_mb: int = 10) -> Optional[str]:
    """
    Validate image file size.
    
    Args:
        content: File content as bytes
        max_size_mb: Maximum allowed size in MB
    
    Returns:
        Error message if validation fails, None otherwise
    """
    size_mb = len(content) / (1024 * 1024)
    if size_mb > max_size_mb:
        return f"File size exceeds maximum allowed size of {max_size_mb}MB"
    return None
