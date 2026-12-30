
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.employee import Employee
from app.models.user import User
from app.models.department import Department

from app.core.dependencies import (
    get_authorized_admin,
    check_password_change,
    get_authorized_employee,
)

from app.schemas.employee import (
    EmployeeCreate,
    EmployeeResponse,
    EmployeeUpdate,
    EmployeeDepartmentResponse,
    EmployeeSelfUpdate,
)


router = APIRouter(
    prefix="/api/employees",
    tags=["Employee Management"]
)


# --------------------------------------------------
# Helper: Admin and Manager authorization
# --------------------------------------------------

def get_admin_or_manager(
    current_user: User = Depends(check_password_change)
):
    if current_user.role not in ["Admin", "Manager"]:
        raise HTTPException(
            status_code=403,
            detail="Access denied"
        )

    return current_user


# --------------------------------------------------
# Employee: View own profile
# IMPORTANT: Keep /me routes before /{employee_id}
# --------------------------------------------------

@router.get("/me", response_model=EmployeeDepartmentResponse)
def get_my_employee_profile(
    current_user: User = Depends(get_authorized_employee),
    db: Session = Depends(get_db)
):
    employee = db.query(Employee).filter(
        Employee.user_id == current_user.id
    ).first()

    if employee is None:
        raise HTTPException(
            status_code=404,
            detail="Employee profile not found"
        )

    return employee


# --------------------------------------------------
# Employee: Update own profile
# --------------------------------------------------

@router.patch("/me", response_model=EmployeeDepartmentResponse)
def update_my_employee_profile(
    employee_data: EmployeeSelfUpdate,
    current_user: User = Depends(get_authorized_employee),
    db: Session = Depends(get_db)
):
    employee = db.query(Employee).filter(
        Employee.user_id == current_user.id
    ).first()

    if employee is None:
        raise HTTPException(
            status_code=404,
            detail="Employee profile not found"
        )

    update_data = employee_data.model_dump(exclude_unset=True)

    # Check whether another employee already uses this email.
    if "email" in update_data and update_data["email"] is not None:
        existing_email = db.query(Employee).filter(
            Employee.email == update_data["email"],
            Employee.id != employee.id
        ).first()

        if existing_email:
            raise HTTPException(
                status_code=400,
                detail="This email is already used by another employee"
            )

    # Update only the permitted profile fields.
    for field, value in update_data.items():
        setattr(employee, field, value)

    db.commit()
    db.refresh(employee)

    return employee


# --------------------------------------------------
# Admin: Create employee
# --------------------------------------------------

@router.post("/", response_model=EmployeeResponse)
def create_employee(
    employee_data: EmployeeCreate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_authorized_admin)
):
    existing_employee = db.query(Employee).filter(
        Employee.employee_code == employee_data.employee_code
    ).first()

    if existing_employee:
        raise HTTPException(
            status_code=400,
            detail="Employee code already exists"
        )

    if employee_data.email is not None:
        existing_email = db.query(Employee).filter(
            Employee.email == employee_data.email
        ).first()

        if existing_email:
            raise HTTPException(
                status_code=400,
                detail="Employee email already exists"
            )

    existing_user = db.query(User).filter(
        User.id == employee_data.user_id
    ).first()

    if existing_user is None:
        raise HTTPException(
            status_code=404,
            detail="User account not found"
        )

    if existing_user.role != "Employee":
        raise HTTPException(
            status_code=400,
            detail="Selected user must have Employee role"
        )

    if existing_user.employee is not None:
        raise HTTPException(
            status_code=400,
            detail="User is already linked to an employee"
        )

    if employee_data.department_id is not None:
        department = db.query(Department).filter(
            Department.id == employee_data.department_id
        ).first()

        if department is None:
            raise HTTPException(
                status_code=404,
                detail="Department not found"
            )

    new_employee = Employee(
        employee_code=employee_data.employee_code,
        first_name=employee_data.first_name,
        last_name=employee_data.last_name,
        email=employee_data.email,
        phone=employee_data.phone,
        designation=employee_data.designation,
        joining_date=employee_data.joining_date,
        salary=employee_data.salary,
        department_id=employee_data.department_id,
        user_id=employee_data.user_id,
        employment_status="Active"
    )

    db.add(new_employee)
    db.commit()
    db.refresh(new_employee)

    return new_employee


# --------------------------------------------------
# Admin/Manager: View all employees
# --------------------------------------------------

@router.get("/", response_model=list[EmployeeResponse])
def get_employees(
    employment_status: str = None,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_admin_or_manager)
):
    query = db.query(Employee)

    if employment_status is not None:
        if employment_status not in ["Active", "Inactive"]:
            raise HTTPException(
                status_code=400,
                detail="Invalid employment status"
            )

        query = query.filter(
            Employee.employment_status == employment_status
        )

    return query.all()


# --------------------------------------------------
# Admin/Manager: Update employee
# --------------------------------------------------

@router.patch("/{employee_id}", response_model=EmployeeResponse)
def update_employee(
    employee_id: int,
    employee_data: EmployeeUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_admin_or_manager)
):
    employee = db.query(Employee).filter(
        Employee.id == employee_id
    ).first()

    if employee is None:
        raise HTTPException(
            status_code=404,
            detail="Employee not found"
        )

    update_data = employee_data.model_dump(exclude_unset=True)

    if current_user.role == "Manager":
        allowed_fields = [
            "first_name",
            "last_name",
            "email",
            "phone",
            "designation"
        ]

        for field in update_data:
            if field not in allowed_fields:
                raise HTTPException(
                    status_code=403,
                    detail=f"Manager cannot update {field}"
                )

    for field, value in update_data.items():
        setattr(employee, field, value)

    db.commit()
    db.refresh(employee)

    return employee


# --------------------------------------------------
# Admin: Update employee status
# --------------------------------------------------

@router.patch("/{employee_id}/status")
def update_employee_status(
    employee_id: int,
    employment_status: str,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_authorized_admin)
):
    employee = db.query(Employee).filter(
        Employee.id == employee_id
    ).first()

    if employee is None:
        raise HTTPException(
            status_code=404,
            detail="Employee not found"
        )

    if employment_status not in ["Active", "Inactive"]:
        raise HTTPException(
            status_code=400,
            detail="Status must be Active or Inactive"
        )

    employee.employment_status = employment_status

    db.commit()
    db.refresh(employee)

    return {
        "message": f"Employee status updated to {employment_status}"
    }
