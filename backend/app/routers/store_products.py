from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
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
        price=float(sp.price) if sp.price is not None else None,
        stock_quantity=sp.stock_quantity,
        stock_status=sp.stock_status,
        last_updated=sp.last_updated,
    )


def _get_store_or_404(store_id: int, db: Session) -> Store:
    store = db.query(Store).filter(Store.id == store_id).first()
    if not store:
        raise HTTPException(status_code=404, detail="Store not found")
    return store


@router.get("/{store_id}/inventory", response_model=list[StoreProductResponse])
def list_inventory(store_id: int, db: Session = Depends(get_db)):
    _get_store_or_404(store_id, db)
    rows = (
        db.query(StoreProduct, Product)
        .join(Product, StoreProduct.product_id == Product.id)
        .filter(StoreProduct.store_id == store_id)
        .all()
    )
    return [_to_response(sp, product) for sp, product in rows]


@router.post("/{store_id}/inventory", response_model=StoreProductResponse, status_code=201)
def add_inventory_item(
    store_id: int, item: StoreProductCreate, db: Session = Depends(get_db)
):
    _get_store_or_404(store_id, db)
    product = db.query(Product).filter(Product.id == item.product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    db_sp = StoreProduct(store_id=store_id, **item.model_dump())
    db.add(db_sp)
    db.commit()
    db.refresh(db_sp)
    return _to_response(db_sp, product)


@router.put(
    "/{store_id}/inventory/{store_product_id}", response_model=StoreProductResponse
)
def update_inventory_item(
    store_id: int,
    store_product_id: int,
    item: StoreProductUpdate,
    db: Session = Depends(get_db),
):
    _get_store_or_404(store_id, db)
    db_sp = (
        db.query(StoreProduct)
        .filter(StoreProduct.id == store_product_id, StoreProduct.store_id == store_id)
        .first()
    )
    if not db_sp:
        raise HTTPException(status_code=404, detail="Inventory item not found")

    for key, value in item.model_dump(exclude_unset=True).items():
        setattr(db_sp, key, value)
    db_sp.last_updated = datetime.now(timezone.utc)
    db.commit()
    db.refresh(db_sp)

    product = db.query(Product).filter(Product.id == db_sp.product_id).first()
    return _to_response(db_sp, product)
