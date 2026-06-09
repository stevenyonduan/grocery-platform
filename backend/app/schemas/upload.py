from pydantic import BaseModel


class ColumnMapping(BaseModel):
    name: str
    price: str
    brand: str | None = None
    category: str | None = None
    upc: str | None = None
    unit: str | None = None
    stock_quantity: str | None = None
    store_sku: str | None = None


class UploadResult(BaseModel):
    total_rows: int
    products_created: int
    products_updated: int
    store_products_created: int
    store_products_updated: int
    errors: list[str]
