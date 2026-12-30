def test_admin_can_create_department(client, admin_user, auth_headers):

    department_data = {
        "name": "Testing Department",
        "description": "Department created during automated testing"
    }

    response = client.post(
        "/api/departments/",
        headers=auth_headers(admin_user),
        json=department_data
    )

    assert response.status_code == 200

    data = response.json()

    assert data["name"] == "Testing Department"
    assert data["description"] == "Department created during automated testing"
    assert "id" in data
