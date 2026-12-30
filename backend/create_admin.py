from app.models.department import Department
from app.models.employee import Employee
from app.models.category import Category
from app.models.product import Product
from app.models.stock_history import StockHistory
from app.models.customer import Customer
from app.models.supplier import Supplier
from app.models.purchase import Purchase
from app.models.purchase_item import PurchaseItem
from app.models.sale import Sale
from app.models.sale_item import SaleItem
from app.models.invoice import Invoice

from app.database.session import SessionLocal
from app.models.user import User
from app.core.security import hash_password
from app.core.config import ADMIN_USERNAME, ADMIN_EMAIL, ADMIN_PASSWORD
from app.models.employee import Employee

if not ADMIN_USERNAME or not ADMIN_EMAIL or not ADMIN_PASSWORD:
    raise ValueError("Admin credentials are missing from .env")

db = SessionLocal()

try:
    existing_admin = db.query(User).filter(
        User.role == "Admin"
    ).first()

    if existing_admin:
        print("An Admin account already exists.")
    else:
        hashed_password = hash_password(ADMIN_PASSWORD)

        admin = User(
            username=ADMIN_USERNAME,
            email=ADMIN_EMAIL,
            hashed_password=hashed_password,
            role="Admin",
            is_active=True,
            must_change_password=True
        )

        db.add(admin)
        db.commit()

        print("Admin created successfully")

except Exception:
    db.rollback()
    raise

finally:
    db.close()
