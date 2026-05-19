from datetime import datetime

from pydantic import BaseModel


class ProductCreate(BaseModel):
    name: str
    brand: str | None = None
    category: str | None = None
    upc: str | None = None
    unit: str | None = None


class ProductResponse(BaseModel):
    id: int
    name: str
    brand: str | None
    category: str | None
    upc: str | None
    unit: str | None
    created_at: datetime

    model_config = {"from_attributes": True}
