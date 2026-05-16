from fastapi import FastAPI

app = FastAPI(
    title="Grocery Platform API",
    version="0.1.0"
)


@app.get("/")
def root():
    return {"message": "Grocery Platform API is running"}


@app.get("/health")
def health_check():
    return {"status": "healthy"}