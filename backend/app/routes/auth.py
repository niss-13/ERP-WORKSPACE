from fastapi import Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.user import User
from app.schemas.user import UserResponse, UserLogin, PasswordChange, UserProfileUpdate
from app.core.security import hash_password, verify_password, create_access_token
from fastapi import APIRouter
from app.core.dependencies import get_current_user

router = APIRouter(
    prefix="/api/auth",
    tags=["Authentication"]
)


@router.post("/login")
def login_user(user: UserLogin, db: Session = Depends(get_db)):

    existing_user = db.query(User).filter(
        User.email == user.email
    ).first()

    if not existing_user:
        raise HTTPException(
            status_code=401, detail="Invalid email or password")

    if not verify_password(user.password, existing_user.hashed_password):
        raise HTTPException(
            status_code=401, detail="Invalid email or password")

    if not existing_user.is_active:
        raise HTTPException(status_code=403, detail="Inactive user")

    access_token = create_access_token(
        data={"sub": str(existing_user.id)}
    )

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "must_change_password": existing_user.must_change_password
    }


@router.get("/me", response_model=UserResponse)
def get_me(current_user: User = Depends(get_current_user)):
    return current_user


@router.patch("/me")
def update_profile(
    profile_data: UserProfileUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    update_data = profile_data.model_dump(exclude_unset=True)

    if not update_data:
        raise HTTPException(
            status_code=400,
            detail="No profile information provided"
        )

    for field, value in update_data.items():
        value = value.strip()

        if value is None or not value.strip():
            raise HTTPException(
                status_code=400,
                detail=f"{field} cannot be empty"
            )

        existing_user = db.query(User).filter(
            getattr(User, field) == value,
            User.id != current_user.id
        ).first()

        if existing_user:
            raise HTTPException(
                status_code=400,
                detail=f"{field} already exists"
            )

        setattr(current_user, field, value)

    db.commit()
    db.refresh(current_user)

    return {
        "message": "Profile updated successfully",
        "user": {
            "id": current_user.id,
            "username": current_user.username,
            "email": current_user.email,
            "role": current_user.role,
            "is_active": current_user.is_active
        }
    }


@router.post("/change-password")
def change_password(
    passwords: PasswordChange,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Verify the user's current password.
    if not verify_password(
        passwords.current_password,
        current_user.hashed_password
    ):
        raise HTTPException(
            status_code=400,
            detail="Incorrect current password"
        )

    # Prevent using the same password again.
    if passwords.current_password == passwords.new_password:
        raise HTTPException(
            status_code=400,
            detail="New password must be different from current password"
        )

    # Check minimum password length.
    if len(passwords.new_password) < 8:
        raise HTTPException(
            status_code=400,
            detail="New password must contain at least 8 characters"
        )

    # Hash and save the new password.
    current_user.hashed_password = hash_password(
        passwords.new_password
    )

    # Remove the temporary password restriction.
    current_user.must_change_password = False

    db.commit()
    db.refresh(current_user)

    return {
        "message": "Password changed successfully"
    }


@router.get("/debug-admin")
def debug_admin(db: Session = Depends(get_db)):
    from app.core.config import ADMIN_EMAIL, ADMIN_PASSWORD
    from app.core.security import verify_password

    admin = db.query(User).filter(
        User.email == ADMIN_EMAIL
    ).first()

    if not admin:
        return {"admin_found": False}

    return {
        "admin_found": True,
        "email_matches": admin.email == ADMIN_EMAIL,
        "is_active": admin.is_active,
        "role": admin.role,
        "password_matches": verify_password(
            ADMIN_PASSWORD,
            admin.hashed_password
        )
    }
