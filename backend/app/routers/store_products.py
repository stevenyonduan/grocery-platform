from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.dependencies.store import get_current_user_store
from app.models.product import Product
from app.models.store import Store
from app.models.store_product import StoreProduct
from app.schemas.store_product import (
    StoreProductCreate,
    StoreProductResponse,
    StoreProductUpdate,
)

router = APIRouter()


def _to_response(sp: StoreProduct, product: Product) -> StoreProductResponse:
    return StoreProductResponse(
        id=sp.id,
        store_id=sp.store_id,
        product_id=sp.product_id,
        product_name=product.name,
        unit=product.unit,
        store_sku=sp.store_sku,
        price=float(sp.price) if sp.price is not None else None,
        stock_quantity=sp.stock_quantity,
        stock_status=sp.stock_status,
        last_updated=sp.last_updated,
    )


@router.get("/{store_id}/inventory", response_model=list[StoreProductResponse])
def list_inventory(
    db: Session = Depends(get_db),
    current_store: Store = Depends(get_current_user_store),
):
    rows = (
        db.query(StoreProduct, Product)
        .join(Product, StoreProduct.product_id == Product.id)
        .filter(StoreProduct.store_id == current_store.id)
        .all()
    )

    return [_to_response(sp, product) for sp, product in rows]


@router.post("/{store_id}/inventory", response_model=StoreProductResponse, status_code=201)
def add_inventory_item(
    item: StoreProductCreate,
    db: Session = Depends(get_db),
    current_store: Store = Depends(get_current_user_store),
):
    product = db.query(Product).filter(Product.id == item.product_id).first()

    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    existing_item = (
        db.query(StoreProduct)
        .filter(
            StoreProduct.store_id == current_store.id,
            StoreProduct.product_id == item.product_id,
        )
        .first()
    )

    if existing_item:
        raise HTTPException(
            status_code=400,
            detail="Product is already in this store's inventory",
        )

    if item.store_sku:
        existing_sku = (
            db.query(StoreProduct)
            .filter(
                StoreProduct.store_id == current_store.id,
                StoreProduct.store_sku == item.store_sku,
            )
            .first()
        )

        if existing_sku:
            raise HTTPException(
                status_code=400,
                detail="Store SKU is already used in this store's inventory",
            )

    db_sp = StoreProduct(
        store_id=current_store.id,
        **item.model_dump(),
    )

    db.add(db_sp)
    db.commit()
    db.refresh(db_sp)

    return _to_response(db_sp, product)


@router.put(
    "/{store_id}/inventory/{store_product_id}",
    response_model=StoreProductResponse,
)
def update_inventory_item(
    store_product_id: int,
    item: StoreProductUpdate,
    db: Session = Depends(get_db),
    current_store: Store = Depends(get_current_user_store),
):
    db_sp = (
        db.query(StoreProduct)
        .filter(
            StoreProduct.id == store_product_id,
            StoreProduct.store_id == current_store.id,
        )
        .first()
    )

    if not db_sp:
        raise HTTPException(status_code=404, detail="Inventory item not found")

    update_data = item.model_dump(exclude_unset=True)

    if "store_sku" in update_data and update_data["store_sku"]:
        existing_sku = (
            db.query(StoreProduct)
            .filter(
                StoreProduct.store_id == current_store.id,
                StoreProduct.store_sku == update_data["store_sku"],
                StoreProduct.id != store_product_id,
            )
            .first()
        )

        if existing_sku:
            raise HTTPException(
                status_code=400,
                detail="Store SKU is already used in this store's inventory",
            )

    for key, value in update_data.items():
        setattr(db_sp, key, value)

    db_sp.last_updated = datetime.now(timezone.utc)

    db.commit()
    db.refresh(db_sp)

    product = db.query(Product).filter(Product.id == db_sp.product_id).first()

    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    return _to_response(db_sp, product)