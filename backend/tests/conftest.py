
import pytest

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool
from fastapi.testclient import TestClient

from app.main import app
from app.database.session import Base, get_db
from app.models.user import User
from app.models.employee import Employee
from app.core.security import hash_password, create_access_token


# Separate temporary SQLite database for testing.
test_engine = create_engine(
    "sqlite://",
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)

TestingSessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=test_engine,
)


@pytest.fixture
def db():
    Base.metadata.create_all(bind=test_engine)

    database = TestingSessionLocal()

    try:
        yield database
    finally:
        database.close()
        Base.metadata.drop_all(bind=test_engine)


@pytest.fixture
def client(db):
    def override_get_db():
        yield db

    app.dependency_overrides[get_db] = override_get_db

    try:
        with TestClient(app) as test_client:
            yield test_client
    finally:
        app.dependency_overrides.clear()


# Create temporary users for different roles.
@pytest.fixture
def admin_user(db):
    user = User(
        username="testadmin",
        email="testadmin@example.com",
        hashed_password=hash_password("TestPassword123"),
        role="Admin",
        is_active=True,
        must_change_password=False,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


@pytest.fixture
def manager_user(db):
    user = User(
        username="testmanager",
        email="testmanager@example.com",
        hashed_password=hash_password("TestPassword123"),
        role="Manager",
        is_active=True,
        must_change_password=False,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


@pytest.fixture
def employee_user(db):
    user = User(
        username="testemployee",
        email="testemployee@example.com",
        hashed_password=hash_password("TestPassword123"),
        role="Employee",
        is_active=True,
        must_change_password=False,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


@pytest.fixture
def unlinked_employee_user(db):
    user = User(
        username="newemployee",
        email="newemployee@example.com",
        hashed_password=hash_password("TestPassword123"),
        role="Employee",
        is_active=True,
        must_change_password=False,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


# Create an employee record linked to an Employee account.
@pytest.fixture
def employee_record(db, employee_user):
    employee = Employee(
        employee_code="EMP-TEST-001",
        first_name="Test",
        last_name="Employee",
        email="employee@example.com",
        phone="9876543210",
        designation="Developer",
        salary=30000,
        employment_status="Active",
        user_id=employee_user.id,
    )

    db.add(employee)
    db.commit()
    db.refresh(employee)

    return employee


# Generate authentication headers for any temporary user.
@pytest.fixture
def auth_headers():
    def create_headers(user):
        token = create_access_token(
            data={"sub": str(user.id)}
        )

        return {
            "Authorization": f"Bearer {token}"
        }

    return create_headers
