import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from starlette.middleware.sessions import SessionMiddleware

from dotenv import load_dotenv

import app.models
from app.db.database import Base, engine
from app.routers import products, stores
from app.routers import store_products
from app.routers import auth
from app.routers import upload

load_dotenv()

Base.metadata.create_all(bind=engine)

frontend_url = os.getenv("FRONTEND_URL", "http://localhost:3000")
session_secret_key = os.getenv("SESSION_SECRET_KEY")

if not session_secret_key:
    raise RuntimeError("SESSION_SECRET_KEY is not set")

app = FastAPI(
    title="Grocery Platform API",
    version="0.1.0"
)

app.add_middleware(
    SessionMiddleware,
    secret_key=session_secret_key,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[frontend_url, "http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/auth", tags=["auth"])
app.include_router(stores.router, prefix="/stores", tags=["stores"])
app.include_router(store_products.router, prefix="/stores", tags=["store_products"])
app.include_router(products.router, prefix="/products", tags=["products"])
app.include_router(upload.router, prefix="/stores", tags=["upload"])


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
