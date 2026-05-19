from datetime import datetime

from pydantic import BaseModel


class StoreCreate(BaseModel):
    name: str
    address: str | None = None
    phone_number: str | None = None
    hours: str | None = None
    store_type: str | None = None


class StoreUpdate(BaseModel):
    name: str | None = None
    address: str | None = None
    phone_number: str | None = None
    hours: str | None = None
    store_type: str | None = None


class StoreResponse(BaseModel):
    id: int
    name: str
    address: str | None
    phone_number: str | None
    hours: str | None
    store_type: str | None
    created_at: datetime

    model_config = {"from_attributes": True}
