# ERP Workspace – ERP Management System

A full-stack Enterprise Resource Planning (ERP) application designed to manage employees, departments, products, customers, suppliers, purchases, sales, and invoices through a centralized workspace.

## Overview

ERP Workspace is a role-based management system built to simplify business operations and maintain organized business records.

The application provides separate access for Admin, Manager, and Employee roles, with permissions based on their responsibilities.

## Features

### Authentication & User Management
- Secure login and authentication.
- Role-based access control.
- Admin-managed user creation.
- Temporary passwords and mandatory password changes.
- Profile management and password updates.

### Dashboard
- Business overview and summary metrics.
- Employee, product, customer, and supplier statistics.
- Purchase and sales value summaries.
- Low-stock product monitoring.

### Employee Management
- Create, view, and update employee records.
- Assign employees to departments.
- Manage employee status.
- Link employee records with login accounts.

### Department Management
- Create and manage departments.
- View department information.
- Manage department assignments.

### Inventory & Product Management
- Product and category management.
- Purchase and selling price tracking.
- Stock quantity management.
- Minimum stock level monitoring.

### Customer & Supplier Management
- Maintain customer records.
- Maintain supplier records.
- Update contact and business information.

### Purchase Management
- Create and manage purchase records.
- Track purchase information and values.

### Sales Management
- Create sales with multiple products.
- Manage sale statuses.
- Update inventory automatically when sales are confirmed.
- Restore stock when confirmed sales are cancelled.

### Invoice Management
- Automatic invoice generation for confirmed sales.
- Track paid and unpaid amounts.
- Record customer payments.
- Calculate outstanding balances.
- Download invoices as PDF documents.

## User Roles

| Role | Permissions |
|---|---|
| Admin | Full system administration and management |
| Manager | Access to permitted business operations |
| Employee | Access to personal profile and employee dashboard |

## Technology Stack

### Frontend
- React
- TypeScript
- Tailwind CSS
- Axios
- React Router
- Lucide React
- jsPDF

### Backend
- Python
- FastAPI
- SQLAlchemy
- Pydantic
- Uvicorn
- JWT Authentication

### Database
- PostgreSQL
- Alembic (Database Migrations)

### Testing
- Pytest
- FastAPI TestClient
- SQLite (Isolated test database)

### Deployment
- Vercel – Frontend hosting
- Render – Backend hosting and PostgreSQL database
- GitHub – Source code management

## Project Structure

```text
ERP-Workspace/
│
├── backend/
│   ├── app/
│   │   ├── core/
│   │   ├── database/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── schemas/
│   │   └── services/
│   │
│   ├── tests/
│   ├── alembic/
│   ├── requirements.txt
│   └── ...
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── layouts/
│   │   ├── pages/
│   │   └── services/
│   │
│   ├── public/
│   ├── package.json
│   └── ...
│
└── README.md
```

## Automated Testing

Backend tests are written using Pytest.

Run the test suite from the backend directory:

```bash
pytest -v
```

Tests use a separate SQLite database to avoid modifying the development PostgreSQL database.

## Deployment Architecture

- Frontend: Vercel
- Backend API: Render
- Database: Render PostgreSQL

The frontend communicates with the backend through its deployed API URL.

## Security

- Password hashing.
- JWT-based authentication.
- Role-based authorization.
- Protected API endpoints.
- Environment variables for sensitive configuration.
- Separate testing database.

Never commit `.env` files, database passwords, JWT secrets, or other credentials to GitHub.

## Future Improvements

- Additional reporting and analytics.
- Enhanced inventory tracking.
- Further automated testing.
- UI and performance improvements.

## Author

Developed as a full-stack ERP management system project.
