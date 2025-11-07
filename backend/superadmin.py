# backend/superadmin.py

from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List, Optional
from datetime import datetime, timedelta # <-- NEW IMPORTS (required for logic)

# Local Imports
import models, schemas
from database import get_db

# --- Router Setup ---
superadmin_router = APIRouter(
    prefix="/superadmin",
    tags=["SuperAdmin Dashboard"],
)

# --- Dependency: SuperAdmin Authorization Check ---
SUPER_ADMIN_EMAIL = "milanraj660@gmail.com" # Must match auth.py

def get_current_superadmin(email: str, db: Session = Depends(get_db)) -> models.User:
    """Authenticates user and verifies they are the SuperAdmin."""
    db_user = db.query(models.User).filter(models.User.email == email).first()
    
    # Check if user exists and their role is exactly 'superadmin'
    if not db_user:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"Forbidden: User not found. Email: {email}"
        )
    if db_user.role != "superadmin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"Forbidden: Only SuperAdmin can access this endpoint. Your role: {db_user.role}"
        )
    return db_user

# --- Schemas for SuperAdmin Response (Define internally) ---

# Reusing BaseModel from schemas, but defining SuperAdmin specific response structures
class FamilySummary(schemas.BaseModel):
    id: int
    name: str
    family_code: str
    admin1_email: str
    total_members: int
    creation_date: Optional[datetime] = None
    subscription_status: str
    plan_renewal_date: Optional[datetime] = None
    
    # Add a Config class to allow serialization from SQLAlchemy models
    class Config:
        from_attributes = True

class DashboardSummary(schemas.BaseModel):
    total_families: int
    total_members_platform: int
    active_subscriptions: int
    estimated_annual_revenue: float


# --- API Endpoint: Get Overall Dashboard Summary ---
@superadmin_router.get("/dashboard", response_model=DashboardSummary)
def get_superadmin_dashboard_summary(
    email: str = Query(None, alias="admin_email"),  # Accept as admin_email or email
    admin_email: str = Query(None),
    db: Session = Depends(get_db)
):
    # Use email or admin_email, whichever is provided
    admin_email_param = email or admin_email
    if not admin_email_param:
        raise HTTPException(status_code=422, detail="email or admin_email parameter is required")
    superadmin = get_current_superadmin(admin_email_param, db)
    # Provides key performance indicators for the SuperAdmin dashboard. (Step 3)
    total_families = db.query(models.Family).count()
    
    # Calculate total members across all families (Using SQL aggregation)
    # The 'func.count()' is used to count all rows in the family_members table
    total_members_platform = db.query(models.FamilyMember).count()
    
    # Calculate active subscriptions (Free year counts as active)
    active_subscriptions = db.query(models.Family).filter(models.Family.is_subscribed == True).count()
    
    # Calculate estimated revenue (assuming Rs 500 annual charge)
    ESTIMATED_REVENUE_PER_FAMILY = 500 
    
    # For demo: Revenue calculation based on active subscriptions (simplified)
    estimated_annual_revenue = active_subscriptions * ESTIMATED_REVENUE_PER_FAMILY
    
    return DashboardSummary(
        total_families=total_families,
        total_members_platform=total_members_platform,
        active_subscriptions=active_subscriptions,
        estimated_annual_revenue=estimated_annual_revenue
    )

# --- API Endpoint: Get Detailed Family List (Summary Only) ---
@superadmin_router.get("/families", response_model=List[FamilySummary])
def get_detailed_family_list(
    email: str = Query(None, alias="admin_email"),  # Accept as admin_email or email
    admin_email: str = Query(None),
    db: Session = Depends(get_db)
):
    # Use email or admin_email, whichever is provided
    admin_email_param = email or admin_email
    if not admin_email_param:
        raise HTTPException(status_code=422, detail="email or admin_email parameter is required")
    superadmin = get_current_superadmin(admin_email_param, db)
    # Retrieves a list of all families with summary information (no member details). (Step 3)
    all_families = db.query(models.Family).all()
    
    summary_list = []
    for family in all_families:
        # Find Admin1's email (The user whose role is admin1 and family_id matches)
        admin1 = db.query(models.User).filter(
            models.User.family_id == family.id,
            models.User.role == "admin1"
        ).first()
        
        # Calculate total members in THIS family
        total_members = db.query(models.FamilyMember).filter(
            models.FamilyMember.family_id == family.id
        ).count()
        
        # Determine Subscription Status
        # Note: This is simplified logic for the hackathon
        if family.is_subscribed and family.plan_renewal_date and family.plan_renewal_date >= datetime.utcnow():
            sub_status = "Paid/Active (Free Year)"
        elif family.is_subscribed and family.plan_renewal_date and family.plan_renewal_date < datetime.utcnow():
            sub_status = "Expired (Due)"
        else:
            sub_status = "Free (1 Year Trial)"

        # Calculate creation date - use plan_renewal_date minus 365 days, or current date if not set
        if family.plan_renewal_date:
            creation_date = family.plan_renewal_date - timedelta(days=365)
        else:
            creation_date = datetime.utcnow()  # Fallback to current date

        summary_list.append(FamilySummary(
            id=family.id,
            name=family.name,
            family_code=family.family_code,
            admin1_email=admin1.email if admin1 else "N/A",
            total_members=total_members,
            creation_date=creation_date,
            subscription_status=sub_status,
            plan_renewal_date=family.plan_renewal_date
        ))
        
    return summary_list