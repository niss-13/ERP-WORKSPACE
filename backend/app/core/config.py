
import os
from dotenv import load_dotenv

# Load local environment variables during development.
load_dotenv()

# Database connection
DATABASE_URL = os.getenv("LOCAL_DATABASE_URL")

# Authentication
SECRET_KEY = os.getenv("SECRET_KEY")

# Initial admin account configuration
ADMIN_USERNAME = os.getenv("ADMIN_USERNAME")
ADMIN_EMAIL = os.getenv("ADMIN_EMAIL")
ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD")

# Fail early if essential configuration is missing.
if not DATABASE_URL:
    raise ValueError("DATABASE_URL environment variable is missing")

if not SECRET_KEY:
    raise ValueError("SECRET_KEY environment variable is missing")
