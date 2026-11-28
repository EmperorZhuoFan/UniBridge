
import os

from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.engine import URL
from sqlalchemy.orm import declarative_base, sessionmaker

# Load environment variables from backend/.env
load_dotenv()

# Build the PostgreSQL connection URL.
DATABASE_URL = URL.create(
    drivername="postgresql+psycopg2",
    username=os.getenv("DB_USER"),
    password=os.getenv("DB_PASSWORD"),
    host=os.getenv("DB_HOST", "localhost"),
    port=int(os.getenv("DB_PORT", "5432")),
    database=os.getenv("DB_NAME", "unibridge"),
)

# Create the database engine.
engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True,
)

# Create database sessions.
SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine,
)

# Base class for database models.
Base = declarative_base()


def get_db():
    """
    Provide a database session for API requests.
    Closes the session after the request finishes.
    """
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()
