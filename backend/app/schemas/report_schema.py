from datetime import datetime
from pydantic import BaseModel
from typing import Optional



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
