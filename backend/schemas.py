# backend/schemas.py

from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime # Removed 'date' import as it's no longer needed for MemberCreate

# --- 1. Schema for Incoming Google Login Data ---
# The frontend sends the user's email and full name after Google authentication.
class AuthLogin(BaseModel):
    email: str
    full_name: Optional[str] = None

# --- 2. Schema for Outgoing Authentication Response ---
# This is the JSON object the backend sends back to the frontend to handle redirection.
class AuthResponse(BaseModel):
    is_authenticated: bool = True
    role: str # "superadmin", "family_admin", "viewer", "new_user"
    family_id: Optional[int] = None # Family ID if they belong to one
    is_first_time: bool = Field(False, alias="isFirstTime") # Renamed to match your workflow (Case C)
    full_name: Optional[str] = None
    email: str
    
    class Config:
        populate_by_name = True

# --- 3. Schema for Family Creation (Incoming Data) ---
class FamilyCreate(BaseModel):
    name: str = Field(..., description="The name of the family, e.g., 'The Ramesh & Ramya Parivar'")
    logo_url: Optional[str] = None

# --- 4. Schema for Family Response (Outgoing Data) ---
class FamilyResponse(FamilyCreate):
    id: int
    family_code: str
    is_subscribed: bool
    plan_renewal_date: datetime 
    
    class Config:
        from_attributes = True 

# --- 5. Schema for Join Request (Incoming Data) ---
class JoinRequestCreate(BaseModel):
    family_code: str = Field(..., description="The unique code of the family to join.")
    requester_email: str = Field(..., description="The email of the authenticated user.")

# --- 6. Schema for Outgoing Join Request Details ---
class JoinRequestResponse(BaseModel):
    id: int
    family_id: int
    requester_email: str
    status: str
    
    class Config:
        from_attributes = True

# --- 7. Schema for Admin Action on a Request (Incoming Data) ---
class JoinRequestAction(BaseModel):
    action: str = Field(..., description="Action to take: 'approve' or 'reject'")


# --- SCHEMAS FOR MEMBER MANAGEMENT (Step 27) ---

# --- 8. Schema for Member Creation/Update (Incoming Data) ---
class MemberCreate(BaseModel):
    name: str
    gender: str = Field(..., description="e.g., Male, Female, Other")
    date_of_birth: Optional[str] = None # <-- CRITICAL FIX: CHANGED TO STRING (str)
    photo_url: Optional[str] = None
    is_alive: bool = True
    
    # Relationships (Admin provides IDs of existing members)
    father_id: Optional[int] = None
    mother_id: Optional[int] = None
    spouse_id: Optional[int] = None
    
    # Programmable fields (using dict to represent JSON/Text field in model)
    extra_details: Optional[dict] = None 

# --- 9. Schema for Member Response (Outgoing Data) ---
class MemberResponse(MemberCreate):
    id: int
    family_id: int
    relationship_to_user: Optional[str] = None  # Dynamic relationship from logged-in user's perspective
    
    class Config:
        from_attributes = True