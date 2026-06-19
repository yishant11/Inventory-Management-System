# InvenTrack — Inventory & Order Management System

A production-ready, fully containerized Inventory & Order Management System built with **React**, **FastAPI**, and **PostgreSQL**.

![Python](https://img.shields.io/badge/Python-3.12-blue)
![React](https://img.shields.io/badge/React-18-61DAFB)
![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-336791)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED)

---

## Features

### Product Management
- Create, read, update, and delete products
- Unique SKU enforcement
- Stock level tracking with low-stock alerts

### Customer Management
- Add and manage customers
- Unique email validation
- Customer directory with search

### Order Management
- Create orders with multiple products
- Automatic stock reduction on order placement
- Stock restoration on order cancellation
- Auto-calculated order totals

### Dashboard
- Total products, customers, and orders
- Revenue tracking
- Low stock alerts
- Recent orders overview

### Business Rules
- ✅ Product SKU must be unique
- ✅ Customer email must be unique
- ✅ Product quantity cannot be negative
- ✅ Orders blocked if inventory is insufficient
- ✅ Stock auto-reduced on order creation
- ✅ Total amount auto-calculated by backend
- ✅ Proper HTTP status codes and error handling

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite |
| Backend | Python 3.12 + FastAPI |
| Database | PostgreSQL 16 |
| ORM | SQLAlchemy 2.0 |
| Containerization | Docker + Docker Compose |
| Web Server | Nginx (frontend) |

---

## Quick Start with Docker

### Prerequisites
- [Docker](https://docs.docker.com/get-docker/) installed
- [Docker Compose](https://docs.docker.com/compose/install/) installed

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/inventory-order-mgmt.git
cd inventory-order-mgmt
```

### 2. Configure environment

```bash
cp .env.example .env
# Edit .env if you want to change default credentials
```

### 3. Build and run

```bash
docker-compose up --build
```

### 4. Access the application

| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:8000 |
| API Docs (Swagger) | http://localhost:8000/docs |
| Health Check | http://localhost:8000/health |

---

## API Endpoints

### Products
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/products/` | Create a new product |
| GET | `/products/` | List all products |
| GET | `/products/{id}` | Get product by ID |
| PUT | `/products/{id}` | Update product |
| DELETE | `/products/{id}` | Delete product |

### Customers
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/customers/` | Create a new customer |
| GET | `/customers/` | List all customers |
| GET | `/customers/{id}` | Get customer by ID |
| DELETE | `/customers/{id}` | Delete customer |

### Orders
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/orders/` | Create a new order |
| GET | `/orders/` | List all orders |
| GET | `/orders/{id}` | Get order details |
| DELETE | `/orders/{id}` | Cancel/delete order |

### Dashboard
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/dashboard/stats` | Dashboard summary |

---

## Project Structure

```
inventory-order-mgmt/
├── backend/
│   ├── app/
│   │   ├── main.py           # FastAPI application
│   │   ├── config.py         # Environment configuration
│   │   ├── database.py       # SQLAlchemy setup
│   │   ├── models.py         # ORM models
│   │   ├── schemas.py        # Pydantic schemas
│   │   ├── crud.py           # Database operations
│   │   └── routers/
│   │       ├── products.py   # Product endpoints
│   │       ├── customers.py  # Customer endpoints
│   │       └── orders.py     # Order endpoints
│   ├── Dockerfile
│   ├── .dockerignore
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   ├── index.css
│   │   ├── api/client.js
│   │   └── components/
│   │       ├── Dashboard.jsx
│   │       ├── ProductList.jsx
│   │       ├── CustomerList.jsx
│   │       ├── OrderList.jsx
│   │       └── OrderDetail.jsx
│   ├── Dockerfile
│   ├── nginx.conf
│   └── .dockerignore
├── docker-compose.yml
├── .env.example
├── .gitignore
└── README.md
```

---

## Deployment

### Backend → Render

1. Push your code to GitHub
2. Go to [Render Dashboard](https://dashboard.render.com)
3. Create a **New Web Service** from your GitHub repo
4. Set root directory to `backend`
5. Set environment to **Docker**
6. Add environment variables:
   - `DATABASE_URL` = your Render PostgreSQL URL
   - `CORS_ORIGINS` = your frontend deployment URL
7. Deploy

### Database → Render PostgreSQL

1. In Render Dashboard, create a **New PostgreSQL** database
2. Copy the **Internal Database URL**
3. Use it as `DATABASE_URL` in your backend service

### Frontend → Vercel

1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Import your GitHub repo
3. Set root directory to `frontend`
4. Set framework preset to **Vite**
5. Add environment variable:
   - `VITE_API_URL` = your deployed backend URL
6. Deploy

### Docker Hub

```bash
# Build and tag the backend image
docker build -t YOUR_DOCKERHUB_USERNAME/inventory-backend:latest ./backend

# Push to Docker Hub
docker login
docker push YOUR_DOCKERHUB_USERNAME/inventory-backend:latest
```

---

## Local Development (Without Docker)

### Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # macOS/Linux
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

---

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `POSTGRES_USER` | PostgreSQL username | `inventory_user` |
| `POSTGRES_PASSWORD` | PostgreSQL password | `inventory_pass` |
| `POSTGRES_DB` | PostgreSQL database name | `inventory_db` |
| `DATABASE_URL` | Full database connection string | auto-constructed |
| `CORS_ORIGINS` | Comma-separated allowed origins | `http://localhost:3000` |
| `VITE_API_URL` | Backend API URL for frontend | `http://localhost:8000` |

---

## License

MIT
