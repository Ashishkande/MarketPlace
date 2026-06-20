import openai
from typing import Optional
from config import settings
from PIL import Image
import io
import numpy as np

if settings.OPENAI_API_KEY:
    openai.api_key = settings.OPENAI_API_KEY


async def analyze_image_quality(image_bytes: bytes) -> dict:
    """Analyze image quality and detect issues"""
    try:
        image = Image.open(io.BytesIO(image_bytes))
        
        # Convert to numpy array for analysis
        img_array = np.array(image)
        
        # Calculate brightness (mean pixel value)
        if len(img_array.shape) == 3:
            brightness = np.mean(img_array)
        else:
            brightness = np.mean(img_array)
        
        # Detect if image is too dark
        is_dark = brightness < 50
        
        # Detect blur using Laplacian variance
        gray = np.array(image.convert('L'))
        laplacian_var = np.var(gray)
        is_blurry = laplacian_var < 100
        
        # Calculate quality score (0-100)
        quality_score = min(100, max(0, int((laplacian_var / 500) * 100)))
        
        return {
            "is_blurry": is_blurry,
            "is_dark": is_dark,
            "quality_score": quality_score,
            "brightness": brightness,
            "sharpness": laplacian_var
        }
    except Exception as e:
        return {
            "is_blurry": False,
            "is_dark": False,
            "quality_score": 50,
            "error": str(e)
        }


async def generate_product_suggestions(image_url: str, title: str = "", description: str = "") -> dict:
    """Use AI to generate product suggestions from image and text"""
    if not settings.OPENAI_API_KEY:
        return {
            "suggested_title": "",
            "suggested_description": "",
            "suggested_category": "",
            "suggested_price": None,
            "error": "OpenAI API key not configured"
        }
    
    try:
        prompt = f"""
        Analyze this product image and any provided text to generate marketplace listing suggestions.
        
        Provided title: {title}
        Provided description: {description}
        
        Generate:
        1. A compelling, SEO-friendly title (max 80 characters)
        2. A detailed, attractive description (max 500 characters)
        3. The most appropriate category from: mobile phones, laptops, electronics, vehicles, furniture, fashion, books, sports equipment, property, jobs, other
        4. A suggested selling price in USD (based on typical market value)
        
        Return as JSON with keys: title, description, category, suggested_price
        """
        
        response = await openai.chat.completions.acreate(
            model="gpt-4-vision-preview",
            messages=[
                {
                    "role": "user",
                    "content": [
                        {"type": "text", "text": prompt},
                        {"type": "image_url", "image_url": {"url": image_url}}
                    ]
                }
            ],
            max_tokens=500
        )
        
        content = response.choices[0].message.content
        # Parse the JSON response (simplified - in production, add proper error handling)
        import json
        try:
            result = json.loads(content)
            return {
                "suggested_title": result.get("title", ""),
                "suggested_description": result.get("description", ""),
                "suggested_category": result.get("category", ""),
                "suggested_price": result.get("suggested_price")
            }
        except:
            return {
                "suggested_title": "",
                "suggested_description": "",
                "suggested_category": "",
                "suggested_price": None,
                "error": "Failed to parse AI response"
            }
    except Exception as e:
        return {
            "suggested_title": "",
            "suggested_description": "",
            "suggested_category": "",
            "suggested_price": None,
            "error": str(e)
        }


async def get_personalized_recommendations(user_id: int, user_history: list) -> list:
    """Generate personalized product recommendations based on user history"""
    if not settings.OPENAI_API_KEY:
        return []
    
    try:
        prompt = f"""
        Based on this user's browsing and wishlist history, recommend product categories they might be interested in:
        
        User history: {user_history}
        
        Recommend 5 categories from: mobile phones, laptops, electronics, vehicles, furniture, fashion, books, sports equipment, property, jobs, other
        
        Return as a JSON array of category names.
        """
        
        response = await openai.chat.completions.acreate(
            model="gpt-3.5-turbo",
            messages=[
                {"role": "user", "content": prompt}
            ],
            max_tokens=200
        )
        
        content = response.choices[0].message.content
        import json
        try:
            recommendations = json.loads(content)
            return recommendations if isinstance(recommendations, list) else []
        except:
            return []
    except Exception as e:
        return []
