from typing import List

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app import crud, schemas
from app.database import get_db

router = APIRouter(prefix="/customers", tags=["Customers"])


@router.post("/", response_model=schemas.CustomerResponse, status_code=201)
def create_customer(
    customer: schemas.CustomerCreate, db: Session = Depends(get_db)
):
    """Create a new customer."""
    return crud.create_customer(db, customer)


@router.get("/", response_model=List[schemas.CustomerResponse])
def list_customers(db: Session = Depends(get_db)):
    """Retrieve all customers."""
    return crud.get_customers(db)


@router.get("/{customer_id}", response_model=schemas.CustomerResponse)
def get_customer(customer_id: int, db: Session = Depends(get_db)):
    """Retrieve customer details by ID."""
    return crud.get_customer(db, customer_id)


@router.delete("/{customer_id}", status_code=204)
def delete_customer(customer_id: int, db: Session = Depends(get_db)):
    """Delete a customer."""
    crud.delete_customer(db, customer_id)
    return None
