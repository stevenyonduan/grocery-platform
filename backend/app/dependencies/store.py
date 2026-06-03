from fastapi import Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.dependencies.auth import get_current_user
from app.models.store import Store
from app.models.user import User


def get_current_user_store(
    store_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Store:
    store = (
        db.query(Store)
        .filter(
            Store.id == store_id,
            Store.owner_id == current_user.id,
        )
        .first()
    )

    if not store:
        raise HTTPException(status_code=404, detail="Store not found")

    return store

def get_current_store(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Store:
    store = (
        db.query(Store)
        .filter(Store.owner_id == current_user.id)
        .first()
    )

    if not store:
        raise HTTPException(
            status_code=403,
            detail="STORE_PROFILE_REQUIRED",
        )

    return store