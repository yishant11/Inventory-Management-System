from typing import List, Optional

from fastapi import HTTPException
from sqlalchemy import func
from sqlalchemy.orm import Session

from app import models, schemas


# ---------------------------------------------------------------------------
# Product CRUD
# ---------------------------------------------------------------------------

def create_product(db: Session, product: schemas.ProductCreate) -> models.Product:
    """Create a new product. Raises 409 if SKU already exists."""
    existing = db.query(models.Product).filter(
        models.Product.sku == product.sku
    ).first()
    if existing:
        raise HTTPException(
            status_code=409,
            detail=f"Product with SKU '{product.sku}' already exists",
        )
    db_product = models.Product(**product.model_dump())
    db.add(db_product)
    db.commit()
    db.refresh(db_product)
    return db_product


def get_products(db: Session) -> List[models.Product]:
    """Retrieve all products."""
    return db.query(models.Product).order_by(models.Product.id.desc()).all()


def get_product(db: Session, product_id: int) -> models.Product:
    """Retrieve a single product by ID. Raises 404 if not found."""
    product = db.query(models.Product).filter(
        models.Product.id == product_id
    ).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product


def update_product(
    db: Session, product_id: int, product_data: schemas.ProductUpdate
) -> models.Product:
    """Update product details. Validates unique SKU if changed."""
    product = get_product(db, product_id)
    update_dict = product_data.model_dump(exclude_unset=True)

    if "sku" in update_dict and update_dict["sku"] != product.sku:
        existing = db.query(models.Product).filter(
            models.Product.sku == update_dict["sku"]
        ).first()
        if existing:
            raise HTTPException(
                status_code=409,
                detail=f"Product with SKU '{update_dict['sku']}' already exists",
            )

    for key, value in update_dict.items():
        setattr(product, key, value)

    db.commit()
    db.refresh(product)
    return product


def delete_product(db: Session, product_id: int) -> None:
    """Delete a product by ID."""
    product = get_product(db, product_id)
    db.delete(product)
    db.commit()


# ---------------------------------------------------------------------------
# Customer CRUD
# ---------------------------------------------------------------------------

def create_customer(
    db: Session, customer: schemas.CustomerCreate
) -> models.Customer:
    """Create a new customer. Raises 409 if email already exists."""
    existing = db.query(models.Customer).filter(
        models.Customer.email == customer.email
    ).first()
    if existing:
        raise HTTPException(
            status_code=409,
            detail=f"Customer with email '{customer.email}' already exists",
        )
    db_customer = models.Customer(**customer.model_dump())
    db.add(db_customer)
    db.commit()
    db.refresh(db_customer)
    return db_customer


def get_customers(db: Session) -> List[models.Customer]:
    """Retrieve all customers."""
    return db.query(models.Customer).order_by(models.Customer.id.desc()).all()


def get_customer(db: Session, customer_id: int) -> models.Customer:
    """Retrieve a single customer by ID. Raises 404 if not found."""
    customer = db.query(models.Customer).filter(
        models.Customer.id == customer_id
    ).first()
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")
    return customer


def delete_customer(db: Session, customer_id: int) -> None:
    """Delete a customer by ID."""
    customer = get_customer(db, customer_id)
    db.delete(customer)
    db.commit()


# ---------------------------------------------------------------------------
# Order CRUD
# ---------------------------------------------------------------------------

def create_order(db: Session, order_data: schemas.OrderCreate) -> models.Order:
    """
    Create an order with stock validation and atomic stock reduction.
    - Validates customer exists
    - Validates all products exist and have sufficient stock
    - Reduces stock for each product
    - Calculates total amount automatically
    """
    # Validate customer exists
    customer = db.query(models.Customer).filter(
        models.Customer.id == order_data.customer_id
    ).first()
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")

    # Validate products and stock
    order_items = []
    total_amount = 0.0

    for item in order_data.items:
        product = db.query(models.Product).filter(
            models.Product.id == item.product_id
        ).first()
        if not product:
            raise HTTPException(
                status_code=404,
                detail=f"Product with ID {item.product_id} not found",
            )
        if product.quantity_in_stock < item.quantity:
            raise HTTPException(
                status_code=400,
                detail=(
                    f"Insufficient stock for '{product.name}' "
                    f"(available: {product.quantity_in_stock}, "
                    f"requested: {item.quantity})"
                ),
            )

        subtotal = product.price * item.quantity
        total_amount += subtotal
        order_items.append(
            {
                "product": product,
                "quantity": item.quantity,
                "unit_price": product.price,
                "subtotal": round(subtotal, 2),
            }
        )

    # Create the order
    db_order = models.Order(
        customer_id=order_data.customer_id,
        total_amount=round(total_amount, 2),
        status="completed",
    )
    db.add(db_order)
    db.flush()  # Get the order ID

    # Create order items and reduce stock
    for item_data in order_items:
        db_item = models.OrderItem(
            order_id=db_order.id,
            product_id=item_data["product"].id,
            quantity=item_data["quantity"],
            unit_price=item_data["unit_price"],
            subtotal=item_data["subtotal"],
        )
        db.add(db_item)

        # Reduce stock
        item_data["product"].quantity_in_stock -= item_data["quantity"]

    db.commit()
    db.refresh(db_order)
    return db_order


def get_orders(db: Session) -> List[dict]:
    """Retrieve all orders with customer name."""
    orders = db.query(models.Order).order_by(models.Order.id.desc()).all()
    result = []
    for order in orders:
        result.append(
            {
                "id": order.id,
                "customer_id": order.customer_id,
                "customer_name": order.customer.full_name if order.customer else None,
                "total_amount": order.total_amount,
                "status": order.status,
                "created_at": order.created_at,
            }
        )
    return result


def get_order(db: Session, order_id: int) -> dict:
    """Retrieve detailed order info including items."""
    order = db.query(models.Order).filter(models.Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    items = []
    for item in order.items:
        items.append(
            {
                "id": item.id,
                "product_id": item.product_id,
                "product_name": item.product.name if item.product else None,
                "product_sku": item.product.sku if item.product else None,
                "quantity": item.quantity,
                "unit_price": item.unit_price,
                "subtotal": item.subtotal,
            }
        )

    return {
        "id": order.id,
        "customer_id": order.customer_id,
        "customer_name": order.customer.full_name if order.customer else None,
        "customer_email": order.customer.email if order.customer else None,
        "total_amount": order.total_amount,
        "status": order.status,
        "created_at": order.created_at,
        "items": items,
    }


def delete_order(db: Session, order_id: int) -> None:
    """Delete/cancel an order and restore stock."""
    order = db.query(models.Order).filter(models.Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    # Restore stock for each item
    for item in order.items:
        product = db.query(models.Product).filter(
            models.Product.id == item.product_id
        ).first()
        if product:
            product.quantity_in_stock += item.quantity

    db.delete(order)
    db.commit()


# ---------------------------------------------------------------------------
# Dashboard Stats
# ---------------------------------------------------------------------------

def get_dashboard_stats(db: Session) -> dict:
    """Get summary statistics for the dashboard."""
    total_products = db.query(func.count(models.Product.id)).scalar() or 0
    total_customers = db.query(func.count(models.Customer.id)).scalar() or 0
    total_orders = db.query(func.count(models.Order.id)).scalar() or 0
    total_revenue = (
        db.query(func.sum(models.Order.total_amount)).scalar() or 0.0
    )

    # Low stock products (quantity <= 10)
    low_stock_query = (
        db.query(models.Product)
        .filter(models.Product.quantity_in_stock <= 10)
        .order_by(models.Product.quantity_in_stock.asc())
        .all()
    )
    low_stock_count = len(low_stock_query)

    # Recent orders (last 5)
    recent_orders_query = (
        db.query(models.Order)
        .order_by(models.Order.id.desc())
        .limit(5)
        .all()
    )
    recent_orders = []
    for order in recent_orders_query:
        recent_orders.append(
            {
                "id": order.id,
                "customer_id": order.customer_id,
                "customer_name": (
                    order.customer.full_name if order.customer else None
                ),
                "total_amount": order.total_amount,
                "status": order.status,
                "created_at": order.created_at,
            }
        )

    return {
        "total_products": total_products,
        "total_customers": total_customers,
        "total_orders": total_orders,
        "low_stock_products": low_stock_count,
        "total_revenue": round(total_revenue, 2),
        "low_stock_items": low_stock_query,
        "recent_orders": recent_orders,
    }
