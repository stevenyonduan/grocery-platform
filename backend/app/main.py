from fastapi import FastAPI, HTTPException
from sqlalchemy import text

from app.db.database import engine
from app.routers import products, stores

app = FastAPI(
    title="Grocery Platform API",
    version="0.1.0"
)

app.include_router(stores.router, prefix="/stores", tags=["stores"])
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
