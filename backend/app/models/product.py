from datetime import datetime

from sqlalchemy import DateTime, String, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.database import Base


class Product(Base):
    __tablename__ = "products"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    brand: Mapped[str | None] = mapped_column(String(255))
    category: Mapped[str | None] = mapped_column(String(100))
    upc: Mapped[str | None] = mapped_column(String(20), unique=True, index=True)
    unit: Mapped[str | None] = mapped_column(String(50))

    normalized_name: Mapped[str | None] = mapped_column(String(255), index=True)
    normalized_brand: Mapped[str | None] = mapped_column(String(255), index=True)
    normalized_product_key: Mapped[str | None] = mapped_column(
        String(500), unique=True, index=True
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
    )

    store_products: Mapped[list["StoreProduct"]] = relationship(
        "StoreProduct",
        back_populates="product",
    )