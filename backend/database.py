# backend/database.py

from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

# 1. Database URL
# We are using SQLite for simplicity in development. It creates a single file.
SQLALCHEMY_DATABASE_URL = "sqlite:///./apnaparivar.db" 

# 2. Database Engine
# connect_args={'check_same_thread': False} is needed only for SQLite 
# to allow multiple threads to interact with the database (required by FastAPI).
engine = create_engine(
    SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}
)

# 3. SessionLocal
# This session will be used to interact with the database.
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# 4. Base
# This base class will be inherited by all your database models.
Base = declarative_base()

# 5. Dependency Function (for FastAPI)
# This function is used by FastAPI endpoints to get a database session 
# and ensure it's closed after the request is finished.

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()