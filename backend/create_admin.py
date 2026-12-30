import app.main
from app.database.session import SessionLocal
from app.models.user import User
from app.core.security import hash_password
from app.core.config import ADMIN_EMAIL, ADMIN_PASSWORD

if not ADMIN_EMAIL or not ADMIN_PASSWORD:
    raise ValueError(
        "Admin credentials are missing from environment variables")

db = SessionLocal()

try:
    admin = db.query(User).filter(
        User.email == ADMIN_EMAIL
    ).first()

    if not admin:
        raise ValueError("Admin account not found in Neon")

    # Update the existing Admin's password securely.
    admin.hashed_password = hash_password(ADMIN_PASSWORD)

    db.commit()

    print("Admin password updated successfully!")
    print("Admin email:", admin.email)

except Exception:
    db.rollback()
    raise

finally:
    db.close()
