from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, Integer, Numeric, String, UniqueConstraint, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.database import Base


class StoreProduct(Base):
    __tablename__ = "store_products"

    __table_args__ = (
        UniqueConstraint("store_id", "product_id", name="uq_store_product_store_product"),
        UniqueConstraint("store_id", "store_sku", name="uq_store_product_store_sku"),
    )

    id: Mapped[int] = mapped_column(primary_key=True, index=True)

    store_id: Mapped[int] = mapped_column(
        ForeignKey("stores.id"), nullable=False, index=True
    )
    product_id: Mapped[int] = mapped_column(
        ForeignKey("products.id"), nullable=False, index=True
    )

    store_sku: Mapped[str | None] = mapped_column(String(100), index=True)

    price: Mapped[float | None] = mapped_column(Numeric(10, 2))
    stock_quantity: Mapped[int | None] = mapped_column(Integer)
    stock_status: Mapped[str | None] = mapped_column(String(50))

    last_updated: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    store: Mapped["Store"] = relationship("Store", back_populates="store_products")
    product: Mapped["Product"] = relationship("Product", back_populates="store_products")