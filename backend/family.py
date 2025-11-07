# backend/family.py

from fastapi import APIRouter, Depends, HTTPException, status, Body, Query
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from typing import Optional
from relationship_utils import calculate_relationship, get_user_member_by_email 

# Utilities
import uuid # For generating unique family codes

# Local Imports
import models, schemas
from database import get_db

# --- Router Setup ---
family_router = APIRouter(
    prefix="/family",
    tags=["Family Management"],
)

# --- Dependency: Current User Checker (Simplified Auth) ---
def get_current_user_db_object(email: str, db: Session) -> models.User:
    """Finds the user based on the email provided (simulating a verified user)."""
    db_user = db.query(models.User).filter(models.User.email == email).first()
    if not db_user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"User with email {email} not found. Must be authenticated to create a family."
        )
    return db_user

# --- Dependency: Admin Authorization Check ---
ADMIN_ROLES = ["admin1", "admin2", "admin3"]

def get_current_admin(email: str, db: Session = Depends(get_db)) -> models.User:
    """Authenticates user and verifies they are an Admin (Admin1/2/3)."""
    db_user = db.query(models.User).filter(models.User.email == email).first()
    
    if not db_user or db_user.role not in ADMIN_ROLES or not db_user.family_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Forbidden: Only Family Admins can manage requests or members."
        )
    return db_user
# ----------------------------------------------------


# --- API Endpoint: Create New Family (Admin1 Path) ---
@family_router.post("/create", response_model=schemas.FamilyResponse, status_code=status.HTTP_201_CREATED)
def create_new_family(
    family_data: schemas.FamilyCreate = Body(..., embed=True),
    user_email: str = Body(..., embed=True),
    db: Session = Depends(get_db)
):
    """Handles the creation of a new family by a new user (making them Admin1)."""
    db_user = get_current_user_db_object(user_email, db)
    
    # 1. Check if user is already registered
    if db_user.role != "unregistered" and db_user.family_id is not None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User is already registered in a family."
        )
    # ... (rest of the creation logic) ...
    
    family_code = str(uuid.uuid4()).split('-')[0].upper() 
    renewal_date = datetime.utcnow() + timedelta(days=365)
    
    db_family = models.Family(
        name=family_data.name, logo_url=family_data.logo_url, family_code=family_code,
        is_subscribed=True, plan_renewal_date=renewal_date
    )
    db.add(db_family)
    db.flush() 
    db.refresh(db_family)

    db_user.role = "admin1"
    db_user.family_id = db_family.id
    db.commit()
    
    return db_family


# --- API Endpoint: Join Existing Family (Step 5B) ---
@family_router.post("/join", status_code=status.HTTP_202_ACCEPTED) 
def join_existing_family(
    request_data: schemas.JoinRequestCreate,
    db: Session = Depends(get_db)
):
    """Handles a user's request to join a family using the Family Code."""
    # ... (Function logic remains the same)
    
    # 1. Check if the Family Code is valid
    db_family = db.query(models.Family).filter(
        models.Family.family_code == request_data.family_code.upper()
    ).first()
    # ... (rest of the logic) ...
    
    if not db_family:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Family Code not found.")

    existing_request = db.query(models.JoinRequest).filter(
        models.JoinRequest.family_id == db_family.id,
        models.JoinRequest.requester_email == request_data.requester_email
    ).first()
    
    if existing_request:
        if existing_request.status == "approved":
            db_user = db.query(models.User).filter(models.User.email == request_data.requester_email).first()
            if db_user:
                db_user.role = "viewer"
                db_user.family_id = db_family.id
                db.commit()
                return {"message": "You have been approved by an Admin and are now a Viewer.", "status": "approved_auto_join"}
            
        elif existing_request.status == "pending":
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Your request is already pending approval.")

    db_request = models.JoinRequest(
        family_id=db_family.id, requester_email=request_data.requester_email, status="pending"
    )
    db.add(db_request)
    db.commit()
    
    return {"message": f"Join request sent successfully to {db_family.name} Admins.", "status": "pending_request"}


# --- API Endpoint: Get Family Information ---
@family_router.get("/info", response_model=schemas.FamilyResponse)
def get_family_info(
    email: str = Query(None, alias="user_email"),  # Accept as user_email or email
    user_email: str = Query(None),
    db: Session = Depends(get_db)
):
    """Get family information for the logged-in user."""
    # Use email or user_email, whichever is provided
    user_email_param = email or user_email
    if not user_email_param:
        raise HTTPException(status_code=422, detail="email or user_email parameter is required")
    
    # 1. Authorize user and get their family
    db_user = db.query(models.User).filter(models.User.email == user_email_param).first()
    if not db_user or not db_user.family_id:
        raise HTTPException(status_code=403, detail="Forbidden: Not linked to a family.")
    
    # 2. Get family information
    db_family = db.query(models.Family).filter(models.Family.id == db_user.family_id).first()
    if not db_family:
        raise HTTPException(status_code=404, detail="Family not found.")
    
    return db_family


# --- API Endpoint: View Pending Requests (Admin Only) ---
@family_router.get("/requests/pending", response_model=list[schemas.JoinRequestResponse])
def get_pending_join_requests(
    email: str = Query(None, alias="admin_email"),  # Accept as admin_email or email
    admin_email: str = Query(None),
    db: Session = Depends(get_db)
):
    # Use email or admin_email, whichever is provided
    admin_email_param = email or admin_email
    if not admin_email_param:
        raise HTTPException(status_code=422, detail="email or admin_email parameter is required")
    admin = get_current_admin(admin_email_param, db)
    # Retrieves all pending join requests for the admin's family.
    pending_requests = db.query(models.JoinRequest).filter(
        models.JoinRequest.family_id == admin.family_id,
        models.JoinRequest.status == "pending"
    ).all()
    
    return pending_requests

# --- API Endpoint: Approve or Reject a Request (Admin Only) ---
@family_router.post("/requests/{request_id}/action")
def take_action_on_join_request(
    request_id: int,
    action_data: schemas.JoinRequestAction,
    email: str = Query(None, alias="admin_email"),  # Accept as admin_email or email
    admin_email: str = Query(None),
    db: Session = Depends(get_db)
):
    # Use email or admin_email, whichever is provided
    admin_email_param = email or admin_email
    if not admin_email_param:
        raise HTTPException(status_code=422, detail="email or admin_email parameter is required")
    admin = get_current_admin(admin_email_param, db)
    # Approves or rejects a join request and updates the request/user status.
    db_request = db.query(models.JoinRequest).filter(
        models.JoinRequest.id == request_id,
        models.JoinRequest.family_id == admin.family_id,
        models.JoinRequest.status == "pending" 
    ).first()

    if not db_request:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Pending request not found for this family or already processed.")

    action = action_data.action.lower()
    
    if action == "approve":
        db_request.status = "approved"
        db_user = db.query(models.User).filter(models.User.email == db_request.requester_email).first()
        if db_user:
            db_user.role = "viewer"
            db_user.family_id = admin.family_id
            
            # Create a FamilyMember record for the approved user
            # Check if member already exists
            existing_member = db.query(models.FamilyMember).filter(
                models.FamilyMember.family_id == admin.family_id,
                models.FamilyMember.name == (db_user.full_name or db_user.email)
            ).first()
            
            if not existing_member:
                # Create new family member from user data
                new_member = models.FamilyMember(
                    family_id=admin.family_id,
                    name=db_user.full_name or db_user.email.split('@')[0],  # Use name or email username
                    gender="Other",  # Default gender, can be updated later
                    date_of_birth=None,
                    photo_url=None,
                    is_alive=True,
                    father_id=None,
                    mother_id=None,
                    spouse_id=None,
                    extra_details_json={"user_email": db_user.email, "joined_via_approval": True}
                )
                db.add(new_member)
        
        db.commit()
        return {"message": f"Request from {db_request.requester_email} approved. User is now a Viewer and added to family members.", "status": "approved"}
        
    elif action == "reject":
        db_request.status = "rejected"
        db.commit()
        return {"message": f"Request from {db_request.requester_email} rejected.", "status": "rejected"}
        
    else:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid action. Must be 'approve' or 'reject'.")


# =================================================================================
#                         FAMILY MEMBER MANAGEMENT (STEP 27)
# =================================================================================

# --- UTILITY: Get Member by ID ---
def get_member_by_id(db: Session, member_id: int, family_id: int) -> models.FamilyMember:
    """Retrieves a member ensuring they belong to the correct family."""
    db_member = db.query(models.FamilyMember).filter(
        models.FamilyMember.id == member_id,
        models.FamilyMember.family_id == family_id
    ).first()
    if not db_member:
        raise HTTPException(status_code=404, detail="Family Member not found or does not belong to your family.")
    return db_member

# --- UTILITY: Convert Member to Dict with Relationship ---
def member_to_dict_with_relationship(db: Session, member: models.FamilyMember, user_email: str, family_id: int) -> dict:
    """Convert a member to a dictionary with relationship_to_user field."""
    all_members = db.query(models.FamilyMember).filter(
        models.FamilyMember.family_id == family_id
    ).all()
    
    user_member = get_user_member_by_email(db, user_email, family_id)
    
    # Get extra_details from extra_details_json
    extra_details = member.extra_details_json if hasattr(member, 'extra_details_json') and member.extra_details_json else {}
    
    return {
        "id": member.id,
        "family_id": member.family_id,
        "name": member.name,
        "gender": member.gender,
        "date_of_birth": member.date_of_birth,
        "photo_url": member.photo_url,
        "is_alive": member.is_alive,
        "father_id": member.father_id,
        "mother_id": member.mother_id,
        "spouse_id": member.spouse_id,
        "relationship_to_user": calculate_relationship(user_member, member, all_members),
        "extra_details": extra_details,
        "extra_details_json": extra_details  # Also include as extra_details_json for compatibility
    }


# --- API Endpoint: Add a New Member (Admin Only) ---
@family_router.post("/members", response_model=schemas.MemberResponse, status_code=status.HTTP_201_CREATED)
def add_family_member(
    member_data: schemas.MemberCreate,
    email: str = Query(None, alias="admin_email"),  # Accept as admin_email or email
    admin_email: str = Query(None),
    db: Session = Depends(get_db)
):
    # Use email or admin_email, whichever is provided
    admin_email_param = email or admin_email
    if not admin_email_param:
        raise HTTPException(status_code=422, detail="email or admin_email parameter is required")
    admin = get_current_admin(admin_email_param, db)
    # Allows Admin to add a new member and define their initial relationships. (Step 7)
    
    # 1. Prepare data for database insertion
    member_data_dict = member_data.model_dump(exclude_none=True, exclude={'extra_details'})
    
    # Handle the programmable field separately
    extra_details_json = member_data.extra_details
    
    db_member = models.FamilyMember(
        **member_data_dict,
        extra_details_json=extra_details_json, 
        family_id=admin.family_id
    )
    
    # 2. Commit to database
    db.add(db_member)
    db.commit()
    db.refresh(db_member)
    
    # 3. Return member with relationship
    admin_email_param = email or admin_email
    return member_to_dict_with_relationship(db, db_member, admin_email_param, admin.family_id)

# --- API Endpoint: Get All Members for Family (Admin & Viewer) ---
@family_router.get("/members", response_model=list[schemas.MemberResponse])
def get_all_family_members(
    email: str = Query(None, alias="user_email"),  # Accept as user_email or email
    user_email: str = Query(None),
    db: Session = Depends(get_db)
):
    """Retrieves all members for a user's family. (Step 8)"""
    # Use email or user_email, whichever is provided
    user_email_param = email or user_email
    if not user_email_param:
        raise HTTPException(status_code=422, detail="email or user_email parameter is required")
    # 1. Authorize user (reuse logic to find user and check if they belong to a family)
    db_user = db.query(models.User).filter(models.User.email == user_email_param).first()
    if not db_user or not db_user.family_id:
        raise HTTPException(status_code=403, detail="Forbidden: Not linked to a family.")
        
    # 2. Get all members for that family ID
    members = db.query(models.FamilyMember).filter(
        models.FamilyMember.family_id == db_user.family_id
    ).all()
    
    # 3. Calculate relationship from user's perspective
    user_member = get_user_member_by_email(db, user_email_param, db_user.family_id)
    
    # Debug: Log user member info
    if user_member:
        print(f"DEBUG Members: User member found - ID: {user_member.id}, Name: {user_member.name}, Father: {user_member.father_id}, Mother: {user_member.mother_id}, Spouse: {user_member.spouse_id}")
    else:
        print(f"DEBUG Members: User member NOT found for email: {user_email_param}")
    
    # 4. Create response with relationship status
    members_with_relationship = []
    for member in members:
        relationship = calculate_relationship(user_member, member, members)
        # Get extra_details from extra_details_json
        extra_details = member.extra_details_json if hasattr(member, 'extra_details_json') and member.extra_details_json else {}
        
        member_dict = {
            "id": member.id,
            "family_id": member.family_id,
            "name": member.name,
            "gender": member.gender,
            "date_of_birth": member.date_of_birth,
            "photo_url": member.photo_url,
            "is_alive": member.is_alive,
            "father_id": member.father_id,
            "mother_id": member.mother_id,
            "spouse_id": member.spouse_id,
            "relationship_to_user": relationship,
            "extra_details": extra_details,
            "extra_details_json": extra_details  # Also include as extra_details_json for compatibility
        }
        members_with_relationship.append(member_dict)
        # Debug log
        print(f"DEBUG Members: {member.name} (ID: {member.id}) - Relationship: {relationship}, Father: {member.father_id}, Mother: {member.mother_id}, Spouse: {member.spouse_id}")
    
    return members_with_relationship

# --- API Endpoint: Update Member Details (Admin Only) ---
@family_router.put("/members/{member_id}", response_model=schemas.MemberResponse)
def update_family_member(
    member_id: int,
    member_data: schemas.MemberCreate,
    email: str = Query(None, alias="admin_email"),  # Accept as admin_email or email
    admin_email: str = Query(None),
    db: Session = Depends(get_db)
):
    # Use email or admin_email, whichever is provided
    admin_email_param = email or admin_email
    if not admin_email_param:
        raise HTTPException(status_code=422, detail="email or admin_email parameter is required")
    admin = get_current_admin(admin_email_param, db)
    # Allows Admin to update member details and relationships.
    db_member = get_member_by_id(db, member_id, admin.family_id)
    
    update_data = member_data.model_dump(exclude_unset=True)
    
    for key, value in update_data.items():
        if key == 'extra_details':
            # Update the programmable field
            setattr(db_member, 'extra_details_json', value)
        elif key in update_data:
            # Update core fields
            setattr(db_member, key, value)
            
    db.commit()
    db.refresh(db_member)
    
    # Return member with relationship
    admin_email_param = email or admin_email
    return member_to_dict_with_relationship(db, db_member, admin_email_param, admin.family_id)
    
# --- API Endpoint: Delete Member (Admin Only) ---
@family_router.delete("/members/{member_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_family_member(
    member_id: int,
    email: str = Query(None, alias="admin_email"),  # Accept as admin_email or email
    admin_email: str = Query(None),
    db: Session = Depends(get_db)
):
    # Use email or admin_email, whichever is provided
    admin_email_param = email or admin_email
    if not admin_email_param:
        raise HTTPException(status_code=422, detail="email or admin_email parameter is required")
    admin = get_current_admin(admin_email_param, db)
    # Allows Admin to delete a member (hard delete for simplicity).
    db_member = get_member_by_id(db, member_id, admin.family_id)

    # Prevent deletion of Admin1 by other admins
    # Check if the member being deleted is associated with Admin1
    admin1_user = db.query(models.User).filter(
        models.User.family_id == admin.family_id,
        models.User.role == "admin1"
    ).first()
    
    if admin1_user:
        # Check if the member being deleted is the Admin1 user
        # We need to match by checking if there's a FamilyMember linked to Admin1
        # For now, we'll prevent any admin except Admin1 from deleting members
        # when Admin1 exists in the family
        if admin.role != "admin1":
            # Additional check: if trying to delete a member that might be Admin1
            # This is a safety measure - Admin1 should be the only one who can delete
            raise HTTPException(
                status_code=403, 
                detail="Forbidden: Only Admin1 can delete family members. Other admins cannot delete members."
            )

    db.delete(db_member)
    db.commit()
    
    return {} # 204 No Content response

# =================================================================================
#                         ADMIN MANAGEMENT (Admin1 Only)
# =================================================================================

# --- API Endpoint: Get All Family Users (Admin1 Only) ---
@family_router.get("/users")
def get_family_users(
    email: str = Query(None, alias="admin_email"),
    admin_email: str = Query(None),
    db: Session = Depends(get_db)
):
    """
    Get all users in the family. Only Admin1 can access this.
    Returns list of users with their roles.
    """
    admin_email_param = email or admin_email
    if not admin_email_param:
        raise HTTPException(status_code=422, detail="email or admin_email parameter is required")
    
    admin = get_current_admin(admin_email_param, db)
    
    # Only Admin1 can view and manage family users
    if admin.role != "admin1":
        raise HTTPException(
            status_code=403,
            detail="Forbidden: Only Admin1 can manage family users."
        )
    
    # Get all users in the family
    family_users = db.query(models.User).filter(
        models.User.family_id == admin.family_id
    ).all()
    
    users_list = []
    for user in family_users:
        users_list.append({
            "id": user.id,
            "email": user.email,
            "full_name": user.full_name,
            "role": user.role,
            "family_id": user.family_id
        })
    
    return users_list


# --- API Endpoint: Promote User to Admin (Admin1 Only) ---
@family_router.post("/users/{user_id}/promote")
def promote_user_to_admin(
    user_id: int,
    new_role: str = Query(..., description="New role: 'admin2' or 'admin3'"),
    email: str = Query(None, alias="admin_email"),
    admin_email: str = Query(None),
    db: Session = Depends(get_db)
):
    """
    Promote a family user to admin role (admin2 or admin3).
    Only Admin1 can perform this action.
    """
    admin_email_param = email or admin_email
    if not admin_email_param:
        raise HTTPException(status_code=422, detail="email or admin_email parameter is required")
    
    admin = get_current_admin(admin_email_param, db)
    
    # Only Admin1 can promote users
    if admin.role != "admin1":
        raise HTTPException(
            status_code=403,
            detail="Forbidden: Only Admin1 can promote users to admin."
        )
    
    # Validate new_role
    if new_role not in ["admin2", "admin3"]:
        raise HTTPException(
            status_code=400,
            detail="Invalid role. Must be 'admin2' or 'admin3'."
        )
    
    # Get the user to promote
    target_user = db.query(models.User).filter(
        models.User.id == user_id,
        models.User.family_id == admin.family_id
    ).first()
    
    if not target_user:
        raise HTTPException(
            status_code=404,
            detail="User not found in your family."
        )
    
    # Prevent promoting Admin1
    if target_user.role == "admin1":
        raise HTTPException(
            status_code=400,
            detail="Cannot change Admin1's role."
        )
    
    # Update the user's role
    target_user.role = new_role
    db.commit()
    db.refresh(target_user)
    
    return {
        "message": f"User {target_user.email} has been promoted to {new_role}.",
        "user": {
            "id": target_user.id,
            "email": target_user.email,
            "full_name": target_user.full_name,
            "role": target_user.role
        }
    }


# --- API Endpoint: Demote Admin to Viewer (Admin1 Only) ---
@family_router.post("/users/{user_id}/demote")
def demote_admin_to_viewer(
    user_id: int,
    email: str = Query(None, alias="admin_email"),
    admin_email: str = Query(None),
    db: Session = Depends(get_db)
):
    """
    Demote an admin (admin2 or admin3) back to viewer.
    Only Admin1 can perform this action.
    """
    admin_email_param = email or admin_email
    if not admin_email_param:
        raise HTTPException(status_code=422, detail="email or admin_email parameter is required")
    
    admin = get_current_admin(admin_email_param, db)
    
    # Only Admin1 can demote admins
    if admin.role != "admin1":
        raise HTTPException(
            status_code=403,
            detail="Forbidden: Only Admin1 can demote admins."
        )
    
    # Get the user to demote
    target_user = db.query(models.User).filter(
        models.User.id == user_id,
        models.User.family_id == admin.family_id
    ).first()
    
    if not target_user:
        raise HTTPException(
            status_code=404,
            detail="User not found in your family."
        )
    
    # Prevent demoting Admin1
    if target_user.role == "admin1":
        raise HTTPException(
            status_code=400,
            detail="Cannot change Admin1's role."
        )
    
    # Only demote if they are currently an admin
    if target_user.role not in ["admin2", "admin3"]:
        raise HTTPException(
            status_code=400,
            detail="User is not an admin. Cannot demote."
        )
    
    # Update the user's role to viewer
    target_user.role = "viewer"
    db.commit()
    db.refresh(target_user)
    
    return {
        "message": f"User {target_user.email} has been demoted to viewer.",
        "user": {
            "id": target_user.id,
            "email": target_user.email,
            "full_name": target_user.full_name,
            "role": target_user.role
        }
    }

# =================================================================================
#                         FAMILY TREE VISUALIZATION (STEP 31)
# =================================================================================

# --- UTILITY: Tree Structure Generator ---
def format_members_to_tree(db_members: list[models.FamilyMember]):
    """
    Transforms a flat list of members into a nested, hierarchical JSON structure
    optimized for tree visualization (Nodes and Edges).
    """
    
    # 1. Create a dictionary for quick lookup by ID
    member_map = {m.id: m for m in db_members}
    
    # 2. Prepare the final structure
    tree_nodes = []
    tree_edges = []
    
    for member in db_members:
        # Create Node (The person)
        node = {
            "id": str(member.id),
            "data": {
                "name": member.name,
                "gender": member.gender,
                "dob": member.date_of_birth,
                "is_alive": member.is_alive,
                # Add any other core details here
            },
            "position": {"x": 0, "y": 0}, # Frontend handles actual positioning
            "type": "memberNode" # Custom type for React Flow
        }
        tree_nodes.append(node)
        
        # Create Edges (Relationships)
        # 2a. Parent-Child Links (Edges flow from Parents to Child)
        if member.father_id in member_map:
            # Edges are typically stored as a list of source/target IDs
            tree_edges.append({
                "id": f"e{member.father_id}-{member.id}",
                "source": str(member.father_id),
                "target": str(member.id),
                "type": "parentChild",
                "label": "Father-Child"
            })
            
        if member.mother_id in member_map:
            tree_edges.append({
                "id": f"e{member.mother_id}-{member.id}",
                "source": str(member.mother_id),
                "target": str(member.id),
                "type": "parentChild",
                "label": "Mother-Child"
            })
            
        # 2b. Spouse Link (A bidirectional link, only draw one edge)
        if member.spouse_id in member_map and member.id < member.spouse_id:
            tree_edges.append({
                "id": f"e{member.id}-{member.spouse_id}",
                "source": str(member.id),
                "target": str(member.spouse_id),
                "type": "spouse",
                "label": "Spouse"
            })

    return {"nodes": tree_nodes, "edges": tree_edges}


# --- API Endpoint: Get Family Tree Data (Admin & Viewer) ---
@family_router.get("/tree")
def get_family_tree(
    email: str = Query(None, alias="user_email"),  # Accept as user_email or email
    user_email: str = Query(None),
    db: Session = Depends(get_db)
):
    """
    Retrieves all family members and formats them into a Nodes/Edges structure
    suitable for tree visualization libraries (e.g., React Flow).
    """
    # Use email or user_email, whichever is provided
    user_email_param = email or user_email
    if not user_email_param:
        raise HTTPException(status_code=422, detail="email or user_email parameter is required")
    # 1. Authorize user (reuse logic to find user and check if they belong to a family)
    db_user = db.query(models.User).filter(models.User.email == user_email_param).first()
    if not db_user or not db_user.family_id:
        raise HTTPException(status_code=403, detail="Forbidden: Not linked to a family.")
        
    # 2. Get all members for that family ID
    members = db.query(models.FamilyMember).filter(
        models.FamilyMember.family_id == db_user.family_id
    ).all()
    
    # 3. Calculate relationship from user's perspective
    user_member = get_user_member_by_email(db, user_email_param, db_user.family_id)
    
    # Debug: Log user member info
    if user_member:
        print(f"DEBUG: User member found - ID: {user_member.id}, Name: {user_member.name}, Father: {user_member.father_id}, Mother: {user_member.mother_id}")
    else:
        print(f"DEBUG: User member NOT found for email: {user_email_param}")
    
    # 4. Format into the desired tree structure with relationships
    tree_data = format_members_to_tree(members)
    
    # 5. Add relationship_to_user to each node
    for node in tree_data.get("nodes", []):
        member_id = int(node["id"])
        member = next((m for m in members if m.id == member_id), None)
        if member:
            relationship = calculate_relationship(user_member, member, members)
            node["data"]["relationship_to_user"] = relationship
            # Debug log
            print(f"DEBUG: Member {member.name} (ID: {member.id}) - Relationship to user: {relationship}, Father: {member.father_id}, Mother: {member.mother_id}")
    
    return tree_data