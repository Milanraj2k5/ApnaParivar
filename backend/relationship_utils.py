# backend/relationship_utils.py

"""
Utility functions for calculating family relationships from a user's perspective.
"""

from typing import Optional, Dict, List
from sqlalchemy.orm import Session
import models


def find_user_member(db: Session, user_email: str, family_id: int) -> Optional[models.FamilyMember]:
    """
    Find the family member that represents the logged-in user.
    Currently, we match by checking if the user's email matches any member name or 
    we can add a user_email field to FamilyMember model later.
    For now, we'll use a heuristic: find the member who is likely the user.
    """
    # TODO: In the future, add user_email to FamilyMember model for direct matching
    # For now, we'll return None and calculate relationships from the first member
    # or we can add logic to match user to member based on name/email
    
    # Placeholder: In a real implementation, you might want to:
    # 1. Add user_email to FamilyMember model
    # 2. Store the user's member_id in the User model
    # 3. Or match by name/email
    
    return None


def calculate_relationship(
    user_member: Optional[models.FamilyMember],
    target_member: models.FamilyMember,
    all_members: List[models.FamilyMember]
) -> str:
    """
    Calculate the relationship from user_member's perspective to target_member.
    Returns a relationship label like "Father", "Mother", "Brother", "Sister", etc.
    This function checks relationships bidirectionally.
    """
    if not user_member:
        return "Family Member"  # Default if user member not found
    
    # If it's the same person
    if user_member.id == target_member.id:
        return "You"
    
    # ===== DIRECT RELATIONSHIPS (from user's perspective) =====
    # User's parents (checking user's father_id and mother_id)
    if target_member.id == user_member.father_id:
        return "Father"
    if target_member.id == user_member.mother_id:
        return "Mother"
    if target_member.id == user_member.spouse_id:
        return "Spouse"
    
    # User's children (checking if target has user as parent)
    if target_member.father_id == user_member.id:
        if target_member.gender == "Male":
            return "Son"
        elif target_member.gender == "Female":
            return "Daughter"
        else:
            return "Child"
    
    if target_member.mother_id == user_member.id:
        if target_member.gender == "Male":
            return "Son"
        elif target_member.gender == "Female":
            return "Daughter"
        else:
            return "Child"
    
    # Siblings (same parents)
    if (user_member.father_id and target_member.father_id and 
        user_member.father_id == target_member.father_id and
        user_member.mother_id and target_member.mother_id and
        user_member.mother_id == target_member.mother_id):
        if target_member.gender == "Male":
            return "Brother"
        elif target_member.gender == "Female":
            return "Sister"
        else:
            return "Sibling"
    
    # Half-siblings (one common parent)
    if (user_member.father_id and target_member.father_id and 
        user_member.father_id == target_member.father_id):
        if target_member.gender == "Male":
            return "Half-Brother"
        elif target_member.gender == "Female":
            return "Half-Sister"
        else:
            return "Half-Sibling"
    
    if (user_member.mother_id and target_member.mother_id and 
        user_member.mother_id == target_member.mother_id):
        if target_member.gender == "Male":
            return "Half-Brother"
        elif target_member.gender == "Female":
            return "Half-Sister"
        else:
            return "Half-Sibling"
    
    # Grandparents
    user_father = next((m for m in all_members if m.id == user_member.father_id), None)
    user_mother = next((m for m in all_members if m.id == user_member.mother_id), None)
    
    if user_father:
        if target_member.id == user_father.father_id:
            return "Paternal Grandfather"
        if target_member.id == user_father.mother_id:
            return "Paternal Grandmother"
    
    if user_mother:
        if target_member.id == user_mother.father_id:
            return "Maternal Grandfather"
        if target_member.id == user_mother.mother_id:
            return "Maternal Grandmother"
    
    # Great Grandparents (Grandparents of parents)
    if user_father:
        paternal_grandfather = next((m for m in all_members if m.id == user_father.father_id), None)
        paternal_grandmother = next((m for m in all_members if m.id == user_father.mother_id), None)
        
        if paternal_grandfather:
            if target_member.id == paternal_grandfather.father_id:
                return "Paternal Great Grandfather"
            if target_member.id == paternal_grandfather.mother_id:
                return "Paternal Great Grandmother"
        
        if paternal_grandmother:
            if target_member.id == paternal_grandmother.father_id:
                return "Paternal Great Grandfather"
            if target_member.id == paternal_grandmother.mother_id:
                return "Paternal Great Grandmother"
    
    if user_mother:
        maternal_grandfather = next((m for m in all_members if m.id == user_mother.father_id), None)
        maternal_grandmother = next((m for m in all_members if m.id == user_mother.mother_id), None)
        
        if maternal_grandfather:
            if target_member.id == maternal_grandfather.father_id:
                return "Maternal Great Grandfather"
            if target_member.id == maternal_grandfather.mother_id:
                return "Maternal Great Grandmother"
        
        if maternal_grandmother:
            if target_member.id == maternal_grandmother.father_id:
                return "Maternal Great Grandfather"
            if target_member.id == maternal_grandmother.mother_id:
                return "Maternal Great Grandmother"
    
    # Grandchildren
    user_children = [m for m in all_members if m.father_id == user_member.id or m.mother_id == user_member.id]
    for child in user_children:
        if target_member.father_id == child.id or target_member.mother_id == child.id:
            if target_member.gender == "Male":
                return "Grandson"
            elif target_member.gender == "Female":
                return "Granddaughter"
            else:
                return "Grandchild"
    
    # Great Grandchildren (Children of grandchildren)
    for child in user_children:
        grandchild = next((m for m in all_members if m.father_id == child.id or m.mother_id == child.id), None)
        if grandchild:
            if target_member.father_id == grandchild.id or target_member.mother_id == grandchild.id:
                if target_member.gender == "Male":
                    return "Great Grandson"
                elif target_member.gender == "Female":
                    return "Great Granddaughter"
                else:
                    return "Great Grandchild"
    
    # Uncles and Aunts (Siblings of parents)
    if user_father:
        # Check if target is a sibling of user's father (paternal uncle/aunt)
        if (target_member.father_id == user_father.father_id or target_member.father_id == user_father.mother_id or
            target_member.mother_id == user_father.father_id or target_member.mother_id == user_father.mother_id):
            if target_member.id != user_father.id:
                if target_member.gender == "Male":
                    return "Paternal Uncle"
                elif target_member.gender == "Female":
                    return "Paternal Aunt"
    
    if user_mother:
        # Check if target is a sibling of user's mother (maternal uncle/aunt)
        if (target_member.father_id == user_mother.father_id or target_member.father_id == user_mother.mother_id or
            target_member.mother_id == user_mother.father_id or target_member.mother_id == user_mother.mother_id):
            if target_member.id != user_mother.id:
                if target_member.gender == "Male":
                    return "Maternal Uncle"
                elif target_member.gender == "Female":
                    return "Maternal Aunt"
    
    # Nephews and Nieces (Children of siblings)
    user_siblings = [m for m in all_members if 
                     (user_member.father_id and m.father_id == user_member.father_id and m.id != user_member.id) or
                     (user_member.mother_id and m.mother_id == user_member.mother_id and m.id != user_member.id)]
    
    for sibling in user_siblings:
        if target_member.father_id == sibling.id or target_member.mother_id == sibling.id:
            if target_member.gender == "Male":
                return "Nephew"
            elif target_member.gender == "Female":
                return "Niece"
            else:
                return "Nephew/Niece"
    
    # Cousins
    # If target's parent is a sibling of user's parent
    target_father = next((m for m in all_members if m.id == target_member.father_id), None)
    target_mother = next((m for m in all_members if m.id == target_member.mother_id), None)
    
    if user_father and target_father:
        if (target_father.father_id == user_father.father_id or 
            target_father.mother_id == user_father.mother_id):
            if target_father.id != user_father.id:
                return "Cousin"
    
    if user_mother and target_mother:
        if (target_mother.father_id == user_mother.father_id or 
            target_mother.mother_id == user_mother.mother_id):
            if target_mother.id != user_mother.id:
                return "Cousin"
    
    # In-laws (spouse's family)
    if user_member.spouse_id:
        spouse = next((m for m in all_members if m.id == user_member.spouse_id), None)
        if spouse:
            if target_member.id == spouse.father_id:
                return "Father-in-Law"
            if target_member.id == spouse.mother_id:
                return "Mother-in-Law"
            if target_member.father_id == spouse.id or target_member.mother_id == spouse.id:
                if target_member.gender == "Male":
                    return "Brother-in-Law"
                elif target_member.gender == "Female":
                    return "Sister-in-Law"
            
            # Spouse's grandparents (in-law grandparents)
            spouse_father = next((m for m in all_members if m.id == spouse.father_id), None)
            spouse_mother = next((m for m in all_members if m.id == spouse.mother_id), None)
            
            if spouse_father:
                if target_member.id == spouse_father.father_id:
                    return "Grandfather-in-Law"
                if target_member.id == spouse_father.mother_id:
                    return "Grandmother-in-Law"
            
            if spouse_mother:
                if target_member.id == spouse_mother.father_id:
                    return "Grandfather-in-Law"
                if target_member.id == spouse_mother.mother_id:
                    return "Grandmother-in-Law"
            
            # Spouse's siblings' children (in-law nephews/nieces)
            spouse_siblings = [m for m in all_members if 
                              (spouse.father_id and m.father_id == spouse.father_id and m.id != spouse.id) or
                              (spouse.mother_id and m.mother_id == spouse.mother_id and m.id != spouse.id)]
            
            for spouse_sibling in spouse_siblings:
                if target_member.father_id == spouse_sibling.id or target_member.mother_id == spouse_sibling.id:
                    if target_member.gender == "Male":
                        return "Nephew-in-Law"
                    elif target_member.gender == "Female":
                        return "Niece-in-Law"
    
    # Step-relationships (if user's parent has a spouse who is not the biological parent)
    if user_member.father_id:
        user_father_obj = next((m for m in all_members if m.id == user_member.father_id), None)
        if user_father_obj and user_father_obj.spouse_id:
            if target_member.id == user_father_obj.spouse_id and target_member.id != user_member.mother_id:
                if target_member.gender == "Male":
                    return "Stepfather"
                elif target_member.gender == "Female":
                    return "Stepmother"
    
    if user_member.mother_id:
        user_mother_obj = next((m for m in all_members if m.id == user_member.mother_id), None)
        if user_mother_obj and user_mother_obj.spouse_id:
            if target_member.id == user_mother_obj.spouse_id and target_member.id != user_member.father_id:
                if target_member.gender == "Male":
                    return "Stepfather"
                elif target_member.gender == "Female":
                    return "Stepmother"
    
    # Step-siblings (children of step-parent)
    if user_father:
        if user_father.spouse_id:
            step_parent = next((m for m in all_members if m.id == user_father.spouse_id), None)
            if step_parent and step_parent.id != user_member.mother_id:
                if target_member.father_id == step_parent.id or target_member.mother_id == step_parent.id:
                    if target_member.id != user_member.id:
                        if target_member.gender == "Male":
                            return "Stepbrother"
                        elif target_member.gender == "Female":
                            return "Stepsister"
    
    if user_mother:
        if user_mother.spouse_id:
            step_parent = next((m for m in all_members if m.id == user_mother.spouse_id), None)
            if step_parent and step_parent.id != user_member.father_id:
                if target_member.father_id == step_parent.id or target_member.mother_id == step_parent.id:
                    if target_member.id != user_member.id:
                        if target_member.gender == "Male":
                            return "Stepbrother"
                        elif target_member.gender == "Female":
                            return "Stepsister"
    
    # Default
    return "Family Member"


def get_user_member_by_email(db: Session, user_email: str, family_id: int) -> Optional[models.FamilyMember]:
    """
    Attempt to find the user's member record by matching email or name.
    Checks extra_details_json for user_email field first, then matches by name.
    """
    # Get user from database
    db_user = db.query(models.User).filter(
        models.User.email == user_email,
        models.User.family_id == family_id
    ).first()
    
    if not db_user:
        return None
    
    # Get all members for this family
    members = db.query(models.FamilyMember).filter(
        models.FamilyMember.family_id == family_id
    ).all()
    
    # First, try to match by email stored in extra_details_json
    for member in members:
        if member.extra_details_json and isinstance(member.extra_details_json, dict):
            if member.extra_details_json.get("user_email") == user_email:
                return member
    
    # If no email match, try to match by name
    if db_user.full_name:
        # Try exact name match
        for member in members:
            if member.name == db_user.full_name:
                return member
        
        # Try partial match (first name)
        user_first_name = db_user.full_name.split()[0] if db_user.full_name else ""
        for member in members:
            member_first_name = member.name.split()[0] if member.name else ""
            if member_first_name == user_first_name:
                return member
    
    # If no match found, return None
    # Relationships will default to "Family Member" if user_member is None
    return None

