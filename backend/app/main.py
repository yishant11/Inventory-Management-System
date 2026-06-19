from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from app.config import settings
from app.database import engine, Base, get_db
from app import crud, schemas
from app.routers import products, customers, orders

# Create all database tables on startup
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Inventory & Order Management API",
    description="A production-ready API for managing products, customers, and orders.",
    version="1.0.0",
)

# CORS middleware
origins = [origin.strip() for origin in settings.CORS_ORIGINS.split(",")]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(products.router)
app.include_router(customers.router)
app.include_router(orders.router)


@app.get("/", tags=["Health"])
def root():
    """Root endpoint — API health check."""
    return {
        "status": "healthy",
        "service": "Inventory & Order Management API",
        "version": "1.0.0",
    }


@app.get("/health", tags=["Health"])
def health_check():
    """Health check endpoint."""
    return {"status": "healthy"}


@app.get(
    "/dashboard/stats",
    response_model=schemas.DashboardStats,
    tags=["Dashboard"],
)
def dashboard_stats(db: Session = Depends(get_db)):
    """Get dashboard summary statistics."""
    return crud.get_dashboard_stats(db)
