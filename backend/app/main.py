import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.modules.auth import router as auth_router
from app.modules.rbac import router as rbac_router
from app.modules.users import router as users_router
from app.modules.departments import router as departments_router
from app.modules.courses import router as courses_router
from app.modules.enrollments import router as enrollments_router
from app.modules.academic import router as academic_router
from app.modules.services import router as services_router
from app.modules.career import router as career_router
from app.modules.command_center import router as command_center_router
from app.modules.student_intelligence import router as student_intelligence_router
from app.modules.onboarding import router as onboarding_router

app = FastAPI(
    title="UniBridge API",
    description="Backend API for the UniBridge university application.",
    version="1.0.0",
)

cors_origins = [
    origin.strip()
    for origin in os.getenv(
        "CORS_ORIGINS",
        "http://localhost:8081,http://127.0.0.1:8081",
    ).split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)

app.include_router(auth_router)
app.include_router(rbac_router)
app.include_router(users_router)
app.include_router(departments_router)
app.include_router(courses_router)
app.include_router(enrollments_router)
app.include_router(academic_router)
app.include_router(services_router)
app.include_router(career_router)
app.include_router(command_center_router)
app.include_router(student_intelligence_router)
app.include_router(onboarding_router)

    
@app.get("/")
def root():
    return {
        "message": "UniBridge API is running successfully."
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }

