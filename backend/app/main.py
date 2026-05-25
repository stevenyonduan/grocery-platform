from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from starlette.middleware.sessions import SessionMiddleware

import app.models
from app.db.database import Base, engine
from app.routers import products, stores
from app.routers import store_products
from app.routers import auth

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Grocery Platform API",
    version="0.1.0"
)

app.add_middleware(
    SessionMiddleware,
    secret_key="dev-secret-key-change-later",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/auth", tags=["auth"])
app.include_router(stores.router, prefix="/stores", tags=["stores"])
app.include_router(store_products.router, prefix="/stores", tags=["store_products"])
app.include_router(products.router, prefix="/products", tags=["products"])


@app.get("/")
def root():
    return {"message": "Grocery Platform API is running"}


@app.get("/health")
def health_check():
    return {"status": "healthy"}

@app.get("/db-check")
def database_check():
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))
        return {"database": "connected"}
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Database connection failed: {str(error)}"
        )
