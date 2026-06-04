from datetime import datetime

from pydantic import BaseModel


class StoreProductCreate(BaseModel):
    product_id: int
    store_sku: str | None = None
    price: float | None = None
    stock_quantity: int | None = None
    stock_status: str | None = None


class StoreProductUpdate(BaseModel):
    store_sku: str | None = None
    price: float | None = None
    stock_quantity: int | None = None
    stock_status: str | None = None


class StoreProductResponse(BaseModel):
    id: int
    store_id: int
    product_id: int
    product_name: str
    unit: str | None
    store_sku: str | None
    price: float | None
    stock_quantity: int | None
    stock_status: str | None
    last_updated: datetime

    model_config = {"from_attributes": True}