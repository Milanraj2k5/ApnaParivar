# backend/auth.py

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import timedelta, datetime
from typing import Optional

# Local Imports
import models, schemas
from database import get_db # Dependency for getting a database session

# --- Router Setup ---
auth_router = APIRouter(
    prefix="/auth",
    tags=["Authentication"],
)

# --- Configuration (for Demo purposes) ---
# Hardcode the SuperAdmin email for initial setup.
SUPER_ADMIN_EMAIL = "milanraj660@gmail.com" # <-- UPDATED TO YOUR EMAIL
# You should use environment variables (dotenv) for this in a real project.

# --- Core Function: Check Role and Build Response ---
def get_user_role(db: Session, email: str, full_name: Optional[str]) -> schemas.AuthResponse:
    """Checks the database for the user's role and existence."""
    
    # 1. Check for SuperAdmin (Case A)
    if email == SUPER_ADMIN_EMAIL:
        # Check if SuperAdmin user exists in DB, create if not
        db_user = db.query(models.User).filter(models.User.email == email).first()
        if not db_user:
            # Create SuperAdmin user in database
            db_user = models.User(
                email=email,
                full_name=full_name or "Platform Super Admin",
                role="superadmin",
                family_id=None,
            )
            db.add(db_user)
            db.commit()
            db.refresh(db_user)
        elif db_user.role != "superadmin":
            # Update existing user to superadmin role
            db_user.role = "superadmin"
            db_user.family_id = None  # SuperAdmin shouldn't have a family
            if full_name:
                db_user.full_name = full_name
            db.commit()
            db.refresh(db_user)
        
        return schemas.AuthResponse(
            role="superadmin",
            email=email,
            full_name=db_user.full_name,
            is_first_time=False,
        )

    # 2. Check for existing User (Case B)
    db_user = db.query(models.User).filter(models.User.email == email).first()

    if db_user:
        # Existing Family User (Admin or Viewer)
        # Check if the user is linked to a family
        if db_user.family_id:
            return schemas.AuthResponse(
                role=db_user.role,
                family_id=db_user.family_id,
                email=db_user.email,
                full_name=db_user.full_name,
                is_first_time=False,
            )
        else:
            # Existing user record but not linked to a family (shouldn't happen often)
             return schemas.AuthResponse(
                role=db_user.role, # Role might be 'unregistered'
                family_id=None,
                email=db_user.email,
                full_name=db_user.full_name,
                is_first_time=True, # Redirect to Choose Family page
            )
            
    # 3. New User (Case C) - Create a temporary user record
    else:
        # Create a new, unregistered user record
        db_user = models.User(
            email=email,
            full_name=full_name,
            role="unregistered", # Default role for new users
            family_id=None,
        )
        db.add(db_user)
        db.commit()
        db.refresh(db_user)
        
        return schemas.AuthResponse(
            role="unregistered",
            email=db_user.email,
            full_name=db_user.full_name,
            is_first_time=True, # New user, needs to choose family path
        )


# --- API Endpoint: Google Login Handler ---
@auth_router.post("/google")
def google_login_handler(
    user_data: schemas.AuthLogin,
    db: Session = Depends(get_db)
):
    """
    Handles the post-Google-login request from the frontend.
    Verifies the email and determines the user's role and next step.
    """
    
    response = get_user_role(db, user_data.email, user_data.full_name)
    
    return response


# --- Utility Endpoint: Inject SuperAdmin (FOR TESTING ONLY) ---
@auth_router.post("/create-superadmin")
def create_initial_superadmin(db: Session = Depends(get_db)):
    """Creates the initial SuperAdmin entry in the DB."""
    if not db.query(models.User).filter(models.User.email == SUPER_ADMIN_EMAIL).first():
        db_user = models.User(
            email=SUPER_ADMIN_EMAIL,
            full_name="Platform Super Admin",
            role="superadmin",
        )
        db.add(db_user)
        db.commit()
        db.refresh(db_user)
        return {"message": "SuperAdmin created successfully."}
    return {"message": "SuperAdmin already exists."}