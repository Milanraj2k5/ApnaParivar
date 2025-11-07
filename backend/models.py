# backend/models.py

from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
from sqlalchemy.types import JSON # <-- NEW IMPORT

# --- CORRECTED IMPORT ---
from database import Base 
# ------------------------


# --- 1. User Model (Handles Authentication and Roles) ---
class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    full_name = Column(String, nullable=True)
    
    role = Column(String, default="unregistered", nullable=False) 
    family_id = Column(Integer, ForeignKey("families.id"), nullable=True) 
    
    # Relationships
    family = relationship("Family", back_populates="users_in_family")

# --- 2. Family Model (The Core Unit for Apna Parivar) ---
class Family(Base):
    __tablename__ = "families"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True, nullable=False) 
    family_code = Column(String, unique=True, index=True, nullable=False)
    logo_url = Column(String, nullable=True)
    
    # Subscription/Payment Data
    is_subscribed = Column(Boolean, default=True)
    plan_renewal_date = Column(DateTime, default=datetime.utcnow) 
    
    # Relationships
    users_in_family = relationship("User", back_populates="family")
    members = relationship("FamilyMember", back_populates="family", cascade="all, delete")
    requests = relationship("JoinRequest", back_populates="family", cascade="all, delete")

# --- 3. Family Member Model (The people in the Tree) ---
class FamilyMember(Base):
    __tablename__ = "family_members"

    id = Column(Integer, primary_key=True, index=True)
    family_id = Column(Integer, ForeignKey("families.id"), nullable=False)
    
    # Core Details
    name = Column(String, nullable=False)
    gender = Column(String, nullable=False)
    date_of_birth = Column(String, nullable=True) # <-- CONFIRMED AS STRING
    photo_url = Column(String, nullable=True)
    
    # Programmable Fields (10 fields based on family owner's choice - using JSON/Text)
    extra_details_json = Column(JSON, nullable=True) # <-- CRITICAL FIX: CHANGED TO JSON TYPE
    
    # Status
    is_alive = Column(Boolean, default=True)
    
    # Relationships (for building the tree)
    father_id = Column(Integer, ForeignKey("family_members.id"), nullable=True)
    mother_id = Column(Integer, ForeignKey("family_members.id"), nullable=True)
    spouse_id = Column(Integer, ForeignKey("family_members.id"), nullable=True) 
    
    # Relationship to Family
    family = relationship("Family", back_populates="members")


# --- 4. Join Request Model (For 5B. Join Existing Family flow) ---
class JoinRequest(Base):
    __tablename__ = "join_requests"
    
    id = Column(Integer, primary_key=True, index=True)
    family_id = Column(Integer, ForeignKey("families.id"), nullable=False)
    requester_email = Column(String, nullable=False)
    status = Column(String, default="pending", nullable=False)
    
    family = relationship("Family", back_populates="requests")