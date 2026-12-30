
import os
from logging.config import fileConfig

from sqlalchemy import create_engine, pool
from alembic import context

from app.database.session import Base

# Import all models so Alembic can detect their tables.
from app.models.user import User
from app.models.employee import Employee
from app.models.department import Department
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

from app.core.config import DATABASE_URL

# Use the direct Neon connection for database migrations.
# Fall back to DATABASE_URL if the direct URL is unavailable.
MIGRATION_DATABASE_URL = (
    os.getenv("DATABASE_URL_UNPOOLED") or DATABASE_URL
)

config = context.config

# Escape percent signs for Alembic configuration interpolation.
config.set_main_option(
    "sqlalchemy.url",
    MIGRATION_DATABASE_URL.replace("%", "%%")
)

if config.config_file_name is not None:
    fileConfig(config.config_file_name)

# Register model metadata for Alembic autogeneration.
target_metadata = Base.metadata


def run_migrations_offline() -> None:
    """Run migrations without opening a database connection."""
    context.configure(
        url=MIGRATION_DATABASE_URL,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
    )

    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online() -> None:
    """Run migrations using a direct database connection."""
    connectable = create_engine(
        MIGRATION_DATABASE_URL,
        poolclass=pool.NullPool
    )

    with connectable.connect() as connection:
        context.configure(
            connection=connection,
            target_metadata=target_metadata
        )

        with context.begin_transaction():
            context.run_migrations()

    connectable.dispose()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
