from typing import List

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app import crud, schemas
from app.database import get_db

router = APIRouter(prefix="/orders", tags=["Orders"])


@router.post("/", response_model=schemas.OrderResponse, status_code=201)
def create_order(order: schemas.OrderCreate, db: Session = Depends(get_db)):
    """Create a new order with stock validation."""
    db_order = crud.create_order(db, order)
    return {
        "id": db_order.id,
        "customer_id": db_order.customer_id,
        "customer_name": (
            db_order.customer.full_name if db_order.customer else None
        ),
        "total_amount": db_order.total_amount,
        "status": db_order.status,
        "created_at": db_order.created_at,
    }


@router.get("/", response_model=List[schemas.OrderResponse])
def list_orders(db: Session = Depends(get_db)):
    """Retrieve all orders."""
    return crud.get_orders(db)


@router.get("/{order_id}", response_model=schemas.OrderDetailResponse)
def get_order(order_id: int, db: Session = Depends(get_db)):
    """Retrieve order details by ID."""
    return crud.get_order(db, order_id)


@router.delete("/{order_id}", status_code=204)
def delete_order(order_id: int, db: Session = Depends(get_db)):
    """Cancel/Delete an order and restore stock."""
    crud.delete_order(db, order_id)
    return None
