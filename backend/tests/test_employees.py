
# Test employee list permissions.

def test_admin_can_view_employees(
    client, admin_user, employee_record, auth_headers
):
    response = client.get(
        "/api/employees/",
        headers=auth_headers(admin_user)
    )

    assert response.status_code == 200
    assert len(response.json()) == 1


def test_manager_can_view_employees(
    client, manager_user, employee_record, auth_headers
):
    response = client.get(
        "/api/employees/",
        headers=auth_headers(manager_user)
    )

    assert response.status_code == 200


def test_employee_cannot_view_all_employees(
    client, employee_user, auth_headers
):
    response = client.get(
        "/api/employees/",
        headers=auth_headers(employee_user)
    )

    assert response.status_code == 403


# Test employee self-service profile.

def test_employee_can_view_own_profile(
    client, employee_user, employee_record, auth_headers
):
    response = client.get(
        "/api/employees/me",
        headers=auth_headers(employee_user)
    )

    assert response.status_code == 200
    assert response.json()["employee_code"] == "EMP-TEST-001"


def test_employee_can_update_own_profile(
    client, employee_user, employee_record, auth_headers
):
    response = client.patch(
        "/api/employees/me",
        headers=auth_headers(employee_user),
        json={
            "first_name": "Updated"
        }
    )

    assert response.status_code == 200
    assert response.json()["first_name"] == "Updated"


# Test Manager restrictions.

def test_manager_cannot_update_employee_salary(
    client, manager_user, employee_record, auth_headers
):
    response = client.patch(
        f"/api/employees/{employee_record.id}",
        headers=auth_headers(manager_user),
        json={
            "salary": "50000"
        }
    )

    assert response.status_code == 403


# Test Admin employee management.

def test_admin_can_create_employee(
    client, admin_user, unlinked_employee_user, auth_headers
):
    response = client.post(
        "/api/employees/",
        headers=auth_headers(admin_user),
        json={
            "user_id": unlinked_employee_user.id,
            "employee_code": "EMP-NEW-001",
            "first_name": "New",
            "last_name": "Employee",
            "email": "newemployee@test.com",
            "designation": "Accountant"
        }
    )

    assert response.status_code == 200
    assert response.json()["employee_code"] == "EMP-NEW-001"


def test_admin_can_update_employee_status(
    client, admin_user, employee_record, auth_headers
):
    response = client.patch(
        f"/api/employees/{employee_record.id}/status",
        headers=auth_headers(admin_user),
        params={
            "employment_status": "Inactive"
        }
    )

    assert response.status_code == 200


def test_manager_cannot_update_employee_status(
    client, manager_user, employee_record, auth_headers
):
    response = client.patch(
        f"/api/employees/{employee_record.id}/status",
        headers=auth_headers(manager_user),
        params={
            "employment_status": "Inactive"
        }
    )

    assert response.status_code == 403


def test_missing_employee_returns_404(
    client, admin_user, auth_headers
):
    response = client.patch(
        "/api/employees/99999",
        headers=auth_headers(admin_user),
        json={
            "first_name": "Updated"
        }
    )

    assert response.status_code == 404
