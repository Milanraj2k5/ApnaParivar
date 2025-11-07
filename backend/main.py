# backend/main.py

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.routing import APIRouter 

# --- CORRECTED IMPORTS (No relative imports: '.') ---
# We can import directly because main.py, database.py, and models.py are in the same folder.
import models 
import database
# ----------------------------------------------------

# --- ROUTER IMPORTS ---
from auth import auth_router 
from family import family_router
from superadmin import superadmin_router # <-- NEW IMPORT
# ----------------------


# --- Create Database Tables Function ---
# Call this function to ensure tables are created before the app starts
def create_db_tables():
    models.Base.metadata.create_all(bind=database.engine)

# Call the function now
create_db_tables()


# Initialize FastAPI app
app = FastAPI(
    title="Apna Parivar Backend API",
    description="API for Family Tree Management Platform with Role-Based Access.",
    version="1.0.0"
)

# --- CORS Middleware Setup ---
origins = [
    "http://localhost:5173",  # Your Frontend URL
    "http://127.0.0.1:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --- Root Endpoint for Testing ---
@app.get("/")
def read_root():
    return {"message": "Welcome to the Apna Parivar API! Server is running."}

# --- INCLUDE ALL ROUTERS ---
app.include_router(auth_router)
app.include_router(family_router) 
app.include_router(superadmin_router) # <-- NEW LINE: SuperAdmin routes are now active
# -------------------------------------