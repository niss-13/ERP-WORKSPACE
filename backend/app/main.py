import os
from fastapi import FastAPI

from fastapi.middleware.cors import CORSMiddleware

from app.models.employee import Employee
from app.routes.auth import router as auth_router
from app.routes.users import router as users_router
from app.routes.employees import router as employees_router

from app.models.department import Department
from app.routes.departments import router as departments_router
from app.routes.categories import router as categories_router
from app.routes.products import router as products_router

# Import Customer API routes
from app.routes.customers import router as customers_router

# Import Supplier API routes
from app.routes.suppliers import router as suppliers_router
from app.routes.purchases import router as purchases_router
from app.routes import sales

from app.routes.dashboard import router as dashboard_router

from app.routes import invoices

app = FastAPI(
    title="ERP Workspace",
    description="An ERP system to manage employees, inventory, customers, suppliers, purchases and sales.",
    version="1.0.0"
)

# Allow the React frontend to communicate with FastAPI

# Allow local development and the deployed Vercel frontend.
frontend_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

# Read the deployed frontend URL from an environment variable.
vercel_url = os.getenv("FRONTEND_URL")

if vercel_url:
    frontend_origins.append(vercel_url.rstrip("/"))

app.add_middleware(
    CORSMiddleware,
    allow_origins=frontend_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(users_router)
app.include_router(employees_router)
app.include_router(departments_router)
app.include_router(categories_router)
app.include_router(products_router)
# Register Customer Management endpoints
app.include_router(customers_router)
app.include_router(suppliers_router)
app.include_router(purchases_router)
app.include_router(sales.router)
app.include_router(dashboard_router)
app.include_router(invoices.router)


@app.get("/")
def home():
    return {"message": "Welcome to ERP Workspace"}
