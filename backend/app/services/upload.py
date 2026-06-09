import csv
import io
import re
from typing import Any

from sqlalchemy.orm import Session

from app.models.product import Product
from app.models.store_product import StoreProduct
from app.schemas.upload import ColumnMapping, UploadResult


COLUMN_ALIASES: dict[str, list[str]] = {
    "name": ["name", "product_name", "item_name", "description", "product", "item"],
    "brand": ["brand", "brand_name", "manufacturer"],
    "category": ["category", "category_name", "dept", "department", "type"],
    "upc": ["upc", "barcode", "gtin", "ean", "upc_code"],
    "unit": ["unit", "unit_size", "size", "pack_size", "unit_of_measure"],
    "price": ["price", "retail_price", "sale_price", "cost", "unit_price", "regular_price"],
    "stock_quantity": ["stock_quantity", "quantity", "qty", "stock", "inventory", "on_hand", "count"],
    "store_sku": ["store_sku", "sku", "item_number", "item_code", "store_code", "internal_sku"],
}


def auto_map_columns(file_headers: list[str]) -> dict[str, str | None]:
    normalized_headers = {h.lower().strip().replace(" ", "_"): h for h in file_headers}
    mapping: dict[str, str | None] = {}
    for field, aliases in COLUMN_ALIASES.items():
        match = next(
            (normalized_headers[alias] for alias in aliases if alias in normalized_headers),
            None,
        )
        mapping[field] = match
    return mapping


def _normalize(text: str) -> str:
    return re.sub(r"[^a-z0-9\s]", "", text.lower().strip())


def _build_product_key(name: str, brand: str | None, unit: str | None) -> str:
    parts = [_normalize(name)]
    if brand:
        parts.append(_normalize(brand))
    if unit:
        parts.append(_normalize(unit))
    return "|".join(parts)


def _extract_row(row: dict[str, Any], mapping: ColumnMapping) -> dict[str, Any]:
    def get(col: str | None) -> str | None:
        if col is None:
            return None
        val = row.get(col)
        if val is None or str(val).strip() == "":
            return None
        return str(val).strip()

    price_str = get(mapping.price)
    price = None
    if price_str:
        try:
            price = float(price_str.replace("$", "").replace(",", ""))
        except ValueError:
            pass

    stock_str = get(mapping.stock_quantity)
    stock_quantity = None
    if stock_str:
        try:
            stock_quantity = int(float(stock_str))
        except ValueError:
            pass

    return {
        "name": get(mapping.name),
        "brand": get(mapping.brand),
        "category": get(mapping.category),
        "upc": get(mapping.upc),
        "unit": get(mapping.unit),
        "price": price,
        "stock_quantity": stock_quantity,
        "store_sku": get(mapping.store_sku),
    }


def _match_or_create_product(db: Session, data: dict[str, Any]) -> tuple[Product, bool]:
    product = None

    if data["upc"]:
        product = db.query(Product).filter(Product.upc == data["upc"]).first()

    if not product and data["name"]:
        key = _build_product_key(data["name"], data["brand"], data["unit"])
        product = db.query(Product).filter(Product.normalized_product_key == key).first()

    if product:
        changed = False
        for field in ("name", "brand", "category", "upc", "unit"):
            if data[field] is not None and getattr(product, field) is None:
                setattr(product, field, data[field])
                changed = True
        if changed:
            db.flush()
        return product, False

    normalized_name = _normalize(data["name"]) if data["name"] else None
    normalized_brand = _normalize(data["brand"]) if data["brand"] else None
    normalized_key = _build_product_key(data["name"], data["brand"], data["unit"]) if data["name"] else None

    product = Product(
        name=data["name"],
        brand=data["brand"],
        category=data["category"],
        upc=data["upc"],
        unit=data["unit"],
        normalized_name=normalized_name,
        normalized_brand=normalized_brand,
        normalized_product_key=normalized_key,
    )
    db.add(product)
    db.flush()
    return product, True


def _upsert_store_product(db: Session, store_id: int, product: Product, data: dict[str, Any]) -> bool:
    sp = (
        db.query(StoreProduct)
        .filter(StoreProduct.store_id == store_id, StoreProduct.product_id == product.id)
        .first()
    )

    if sp:
        sp.price = data["price"]
        sp.stock_quantity = data["stock_quantity"]
        if data["store_sku"]:
            sp.store_sku = data["store_sku"]
        db.flush()
        return False

    sp = StoreProduct(
        store_id=store_id,
        product_id=product.id,
        store_sku=data["store_sku"],
        price=data["price"],
        stock_quantity=data["stock_quantity"],
    )
    db.add(sp)
    db.flush()
    return True


def parse_csv(content: bytes) -> tuple[list[str], list[dict[str, Any]]]:
    text = content.decode("utf-8-sig")
    reader = csv.DictReader(io.StringIO(text))
    headers = list(reader.fieldnames or [])
    rows = list(reader)
    return headers, rows


def parse_excel(content: bytes) -> tuple[list[str], list[dict[str, Any]]]:
    import openpyxl

    wb = openpyxl.load_workbook(io.BytesIO(content), data_only=True)
    ws = wb.worksheets[0]
    rows_iter = ws.iter_rows(values_only=True)

    # Skip leading empty rows; first non-empty row is the header row
    raw_header_row: tuple = ()
    for row in rows_iter:
        if any(cell is not None for cell in row):
            raw_header_row = row
            break

    headers = [str(h).strip() if h is not None else "" for h in raw_header_row]
    rows = []
    for row in rows_iter:
        if not any(cell is not None for cell in row):
            continue
        rows.append({headers[i]: (str(v).strip() if v is not None else "") for i, v in enumerate(row)})
    wb.close()
    return headers, rows


def process_upload(
    db: Session,
    store_id: int,
    rows: list[dict[str, Any]],
    mapping: ColumnMapping,
) -> UploadResult:
    result = UploadResult(
        total_rows=len(rows),
        products_created=0,
        products_updated=0,
        store_products_created=0,
        store_products_updated=0,
        errors=[],
    )

    for i, row in enumerate(rows, start=2):
        try:
            data = _extract_row(row, mapping)

            if not data["name"]:
                result.errors.append(f"Row {i}: missing name, skipped")
                continue
            if data["price"] is None:
                result.errors.append(f"Row {i}: missing or invalid price, skipped")
                continue

            product, created = _match_or_create_product(db, data)
            if created:
                result.products_created += 1
            else:
                result.products_updated += 1

            sp_created = _upsert_store_product(db, store_id, product, data)
            if sp_created:
                result.store_products_created += 1
            else:
                result.store_products_updated += 1

        except Exception as e:
            result.errors.append(f"Row {i}: {str(e)}")

    db.commit()
    return result
