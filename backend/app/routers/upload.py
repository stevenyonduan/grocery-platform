import json

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.dependencies.store import get_current_store
from app.models.store import Store
from app.schemas.upload import ColumnMapping, UploadResult
from app.services.upload import (
    COLUMN_ALIASES,
    auto_map_columns,
    parse_csv,
    parse_excel,
    process_upload,
)

router = APIRouter()


def _parse_file(file: UploadFile, content: bytes) -> tuple[list[str], list[dict]]:
    filename = file.filename or ""
    if filename.endswith(".csv") or (file.content_type or "").startswith("text/csv"):
        return parse_csv(content)
    if filename.endswith((".xlsx", ".xls")):
        return parse_excel(content)
    raise HTTPException(
        status_code=400,
        detail="Unsupported file type. Upload a CSV or Excel file.",
    )


@router.get("/upload/column-aliases")
def get_column_aliases():
    return COLUMN_ALIASES


@router.post("/upload/auto-map")
async def auto_map(
    file: UploadFile = File(...),
    store: Store = Depends(get_current_store),
):
    content = await file.read()
    headers, rows = _parse_file(file, content)
    mapping = auto_map_columns(headers)
    return {
        "headers": [h for h in headers if h],
        "mapping": mapping,
        "preview_rows": rows[:5],
        "total_rows": len(rows),
    }


@router.post("/upload", response_model=UploadResult)
async def upload_inventory(
    file: UploadFile = File(...),
    column_mapping: str = Form(...),
    store: Store = Depends(get_current_store),
    db: Session = Depends(get_db),
):
    try:
        mapping = ColumnMapping(**json.loads(column_mapping))
    except Exception:
        raise HTTPException(status_code=422, detail="Invalid column mapping format.")

    content = await file.read()
    headers, rows = _parse_file(file, content)

    if not rows:
        raise HTTPException(status_code=400, detail="The uploaded file is empty.")

    return process_upload(db, store.id, rows, mapping)
