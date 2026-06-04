from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.product import Product
from app.schemas.product import ProductCreate, ProductResponse

router = APIRouter()


def normalize_text(value: str | None) -> str | None:
    if value is None:
        return None

    return " ".join(value.lower().strip().split())


def build_normalized_product_key(product: ProductCreate) -> str:
    normalized_brand = normalize_text(product.brand) or ""
    normalized_name = normalize_text(product.name) or ""
    normalized_unit = normalize_text(product.unit) or ""

    return f"{normalized_brand}|{normalized_name}|{normalized_unit}"


@router.post("/", response_model=ProductResponse, status_code=201)
def create_product(product: ProductCreate, db: Session = Depends(get_db)):
    existing_product = None

    if product.upc:
        existing_product = (
            db.query(Product)
            .filter(Product.upc == product.upc)
            .first()
        )

    normalized_name = normalize_text(product.name)
    normalized_brand = normalize_text(product.brand)
    normalized_product_key = build_normalized_product_key(product)

    if not existing_product:
        existing_product = (
            db.query(Product)
            .filter(Product.normalized_product_key == normalized_product_key)
            .first()
        )

    if existing_product:
        raise HTTPException(
            status_code=400,
            detail="Product already exists",
        )

    db_product = Product(
        **product.model_dump(),
        normalized_name=normalized_name,
        normalized_brand=normalized_brand,
        normalized_product_key=normalized_product_key,
    )

    db.add(db_product)
    db.commit()
    db.refresh(db_product)
    return db_product


@router.get("/", response_model=list[ProductResponse])
def list_products(db: Session = Depends(get_db)):
    return db.query(Product).all()


@router.get("/{product_id}", response_model=ProductResponse)
def get_product(product_id: int, db: Session = Depends(get_db)):
    product = db.query(Product).filter(Product.id == product_id).first()

    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    return product