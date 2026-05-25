from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.dependencies.auth import get_current_user
from app.models.store import Store
from app.models.user import User
from app.schemas.store import StoreCreate, StoreResponse, StoreUpdate

router = APIRouter()


@router.post("/", response_model=StoreResponse, status_code=201)
def create_store(
    store: StoreCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    ):

    existing_store = (
        db.query(Store)
        .filter(Store.owner_id == current_user.id)
        .first()
    )

    if existing_store:
        raise HTTPException(
            status_code=400,
            detail="This user already has a store",
        )
    
    db_store = Store(
        **store.model_dump(),
        owner_id=current_user.id,
    )

    db.add(db_store)
    db.commit()
    db.refresh(db_store)

    return db_store


@router.get("/", response_model=list[StoreResponse])
def list_stores(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    ):

    return (
        db.query(Store)
        .filter(Store.owner_id == current_user.id)
        .all()
    )


@router.get("/{store_id}", response_model=StoreResponse)
def get_store(
    store_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    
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


@router.put("/{store_id}", response_model=StoreResponse)
def update_store(
    store_id: int,
    store: StoreUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    ):

    db_store = (
        db.query(Store)
        .filter(Store.id == store_id,
                Store.owner_id == current_user.id
                )
        .first()
    )
    if not db_store:
        raise HTTPException(status_code=404, detail="Store not found")
    
    for key, value in store.model_dump(exclude_unset=True).items():
        setattr(db_store, key, value)
    db.commit()
    db.refresh(db_store)
    return db_store
