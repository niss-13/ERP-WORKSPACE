
def test_admin_login_success(client, admin_user):
    response = client.post(
        "/api/auth/login",
        json={
            "email": "testadmin@example.com",
            "password": "TestPassword123"
        }
    )

    assert response.status_code == 200

    data = response.json()

    assert "access_token" in data
    assert data["token_type"] == "bearer"
    assert data["must_change_password"] is False


def test_login_wrong_password(client, admin_user):
    response = client.post(
        "/api/auth/login",
        json={
            "email": "testadmin@example.com",
            "password": "WrongPassword123"
        }
    )

    assert response.status_code == 401


def test_login_unknown_email(client):
    response = client.post(
        "/api/auth/login",
        json={
            "email": "unknown@example.com",
            "password": "TestPassword123"
        }
    )

    assert response.status_code == 401


def test_login_inactive_user(client, db):
    from app.models.user import User
    from app.core.security import hash_password

    inactive_user = User(
        username="inactiveadmin",
        email="inactive@example.com",
        hashed_password=hash_password("TestPassword123"),
        role="Admin",
        is_active=False,
        must_change_password=False
    )

    db.add(inactive_user)
    db.commit()

    response = client.post(
        "/api/auth/login",
        json={
            "email": "inactive@example.com",
            "password": "TestPassword123"
        }
    )

    assert response.status_code == 403
