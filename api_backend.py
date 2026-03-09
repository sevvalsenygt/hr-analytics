from fastapi import FastAPI, HTTPException, Depends, Request, BackgroundTasks, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import create_engine, Column, Float, Integer, String, Text, ForeignKey, DateTime, Boolean
from sqlalchemy.orm import sessionmaker, Session, declarative_base
from sqlalchemy.dialects.mysql import JSON
from passlib.context import CryptContext
from jose import JWTError, jwt
from datetime import datetime, timedelta
from pydantic import BaseModel
from typing import List, Optional, Dict, Union, Any
import httpx
import requests
import json
import os
import uvicorn
from fastapi.security import OAuth2PasswordBearer
from enum import Enum
import uuid
import argparse
import cv2
import numpy as np
try:
    from deepface import DeepFace
except ImportError:
    DeepFace = None

app = FastAPI()

# CORS middleware
origins = [
    "http://localhost",
    "http://localhost:3000",  # React app runs on port 3000
    "https://localhost",
    "https://localhost:3000",  # HTTPS React app
    "http://localhost:5000",
    "http://localhost:8000",
    "http://localhost:8001",
    "http://localhost:8002",
    "http://localhost:8003",
    "https://localhost:8000",
    "https://localhost:8001",
    "https://localhost:8002",
    "https://localhost:8003",
    "https://192.168.1.179:3000",
]

# Add CORSMiddleware to the app
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,  # Allow all origins or specify your frontend URL
    allow_credentials=True,
    allow_methods=["*"],  # Allow all HTTP methods (GET, POST, etc.)
    allow_headers=["*"],  # Allow all headers
)

# SERVICES
NLP_SERVICE_API_URL = "http://localhost:8001"
EMOTION_SERVICE_API_URL = "http://localhost:8005"

# Database setup
DATABASE_URL = "mysql+pymysql://root:@localhost/hr_analytics"
engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

# Security settings
SECRET_KEY = "HR_Analytics_SECREt"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# Models
class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(80), unique=True, nullable=False)
    hashed_password = Column(String(200), nullable=False)
    role = Column(String(20), nullable=False)  # 'admin', 'hr_manager', 'interviewer'
    first_name = Column(String(50), nullable=False)
    last_name = Column(String(50), nullable=False)
    company_id = Column(Integer, ForeignKey('companies.id'), nullable=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    last_login = Column(DateTime, nullable=True)

class Company(Base):
    __tablename__ = "companies"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    industry = Column(String(50), nullable=False)
    size = Column(String(20), nullable=False)  # e.g., '1-50', '51-200', '201-1000', '1000+'
    location = Column(String(100), nullable=False)
    description = Column(Text, nullable=True)
    website = Column(String(200), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    logo_url = Column(String(200), nullable=True)
    is_active = Column(Boolean, default=True)

class Department(Base):
    __tablename__ = "departments"
    id = Column(Integer, primary_key=True, index=True)
    company_id = Column(Integer, ForeignKey('companies.id'), nullable=False)
    name = Column(String(50), nullable=False)
    description = Column(Text, nullable=True)

class JobPosting(Base):
    __tablename__ = "job_postings"
    id = Column(Integer, primary_key=True, index=True)
    company_id = Column(Integer, ForeignKey('companies.id'), nullable=False)
    department_id = Column(Integer, ForeignKey('departments.id'), nullable=False)
    title = Column(String(100), nullable=False)
    description = Column(Text, nullable=False)
    requirements = Column(JSON, nullable=False)
    status = Column(String(20), nullable=False)  # 'active', 'closed', 'draft'
    budget = Column(String(100), nullable=True)
    location = Column(String(100), nullable=True)  # Added location field
    created_at = Column(DateTime, default=datetime.utcnow)
    expires_at = Column(DateTime, nullable=True)

class Candidate(Base):
    __tablename__ = "candidates"
    id = Column(Integer, primary_key=True, autoincrement=True)
    personalInfo = Column(JSON, nullable=False)  # Store as JSON
    professionalInfo = Column(JSON, nullable=False)  # Store as JSON
    education = Column(JSON, nullable=False)  # Store as JSON
    skills = Column(JSON, nullable=False)  # Store as JSON
    languages = Column(JSON, nullable=False)  # Store as JSON
    certificates = Column(JSON, nullable=False)  # Store as JSON
    openEnded = Column(JSON, nullable=True)  # Store Open-Ended Responses as JSON
    sentiment_analysis_status = Column(String(20), nullable = True)
    company_id = Column(Integer, ForeignKey('companies.id'), nullable=False)
    job_posting_id = Column(Integer, ForeignKey('job_postings.id'), nullable=False)
    status = Column(String(20), nullable=False, default='applied')  # 'applied', 'screening', 'interviewing', 'offered', 'rejected', 'hired'
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class VideoInterview(Base):
    __tablename__ = "video_interviews"
    candidateID = Column(Integer, primary_key=True, nullable=False)
    videoPath = Column(String(200), nullable=False)
    referenceImagePath = Column(String(200), nullable=False)
    date = Column(String(200), nullable=True)
    duration = Column(String(200), nullable=True)
    interviewer = Column(String(200), nullable=True)
    notes = Column(String(200), nullable=True)
    
class EmotionAnalysis(Base):
    __tablename__ = "emotion_analysis"
    candidateID = Column(Integer, primary_key=True, nullable=False)
    overallScore = Column(JSON, nullable=False)  # Use JSON to store the overallScore
    timelineData = Column(JSON, nullable=False)  # Store timelineData as JSON
    dominantEmotions = Column(JSON, nullable=False)  # Store dominantEmotions as JSON
    summary = Column(JSON, nullable=False)  # Store summary as JSON
    
class JobApplication(Base):
    __tablename__ = "job_applications"
    id = Column(Integer, primary_key=True, index=True)
    job_posting_id = Column(Integer, ForeignKey('job_postings.id'), nullable=False)
    candidate_id = Column(Integer, ForeignKey('candidates.id'), nullable=False)
    status = Column(String(20), nullable=False, default='applied')  # 'applied', 'in_review', 'interview_scheduled', 'hired', 'rejected'
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    interview_date = Column(DateTime, nullable=True)
    meeting_url = Column(String(500), nullable=True)  # Store meeting URL for interviews
    notes = Column(Text, nullable=True)
    
class DominantEmotion(BaseModel):
    name: str
    value: float
    
class UserCreate(BaseModel):
    email: str
    password: str
    role: str
    first_name: str
    last_name: str
    company_id: Optional[int] = None

class UserUpdate(BaseModel):
    email: str
    password: Optional[str] = None
    role: str
    first_name: str
    last_name: str
    company_id: Optional[int] = None
   
class Token(BaseModel):
    access_token: str
    token_type: str
    user_id: int
    role: str
    company_id: Optional[int] = None

# Personal Information
class PersonalInfo(BaseModel):
    name: str
    email: str
    phone: str
    location: str
    linkedin: Optional[str] = None
    website: Optional[str] = None
    birthDate: str
    avatar: Optional[str] = None

# Professional Information
class ProfessionalInfo(BaseModel):
    currentPosition: str
    experience: str
    department: str
    expectedSalary: str
    availableFrom: str
    preferredWorkType: str

# Education Info
class Education(BaseModel):
    degree: str
    school: str
    year: str
    gpa: str

# Skills
class Skill(BaseModel):
    name: str
    level: int

# Languages
class Language(BaseModel):
    name: str
    level: str

# Certificates
class Certificate(BaseModel):
    name: str
    issuer: str
    date: str

class OpenEnded(BaseModel):
    question1: Optional[str] = None
    question2: Optional[str] = None
    question3: Optional[str] = None
    
# Candidate Create Model
class CandidateCreate(BaseModel):
    personalInfo: PersonalInfo
    professionalInfo: ProfessionalInfo
    education: List[Education]
    skills: List[Skill]
    languages: List[Language]
    certificates: List[Certificate]
    openEnded : OpenEnded
    sentiment_analysis_status : Optional[str] = None
    company_id: int
    job_posting_id: int
    
    
class VideoInterviewCreate(BaseModel):
    candidateID : int
    videoPath : str
    referenceImagePath : str
    date : Optional[str] = "N/A"
    duration : Optional[str] = "N/A"
    interviewer : Optional[str] = "N/A"
    notes : Optional[str] = "N/A"

class EmotionAnalysisCreate(BaseModel):
    candidateID: int
    overallScore: Optional[Dict[str, float]] = {"confidence": 0.0, "engagement": 0.0, "stress": 0.0, "authenticity": 0.0}
    timelineData: Optional[List[Dict[str, float]]] = []
    dominantEmotions: Optional[List[Dict[str, float]]] = []
    summary: Optional[Dict[str, str]] = {"dominantEmotion": "", "averageHappiness": "", "stressLevel": "", "emotionalBalance": ""}

class EmotionAnalysisResponse(BaseModel):
    candidateID: int
    overallScore: Dict[str, float]
    timelineData: List[Dict[str, str]]
    dominantEmotions: List[DominantEmotion]
    summary: Dict[str, str]

    class Config:
        from_attributes = True
    
class CandidateResponse(BaseModel):
    id: int
    personalInfo: PersonalInfo
    professionalInfo: ProfessionalInfo
    education: List[Education]
    skills: List[Skill]
    languages: List[Language]
    certificates: List[Certificate]
    openEnded : OpenEnded
    sentiment_analysis_status : str

    class Config:
        from_attributes = True
    
class VideoResponse(BaseModel):
    candidateID : int
    videoPath : str
    referenceImagePath : str
    date : str
    duration : str
    interviewer : str
    notes : str
    
    class Config:
        from_attributes = True
        
# Utility functions
def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    expire = datetime.utcnow() + (expires_delta or timedelta(minutes=15))
    to_encode.update({"exp": expire, "sub": data.get("sub")})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# Routes
@app.post("/register", response_model=dict)
def register(user: UserCreate, db: Session = Depends(get_db)):
    hashed_password = get_password_hash(user.password)
    db_user = User(
        email=user.email,
        hashed_password=hashed_password,
        role=user.role,
        first_name=user.first_name,
        last_name=user.last_name,
        company_id=user.company_id
    )
    db.add(db_user)
    try:
        db.commit()
        return {"message": "User registered successfully"}
    except:
        db.rollback()
        raise HTTPException(status_code=400, detail="Username already exists")

class UserRole(str, Enum):
    ADMIN = "admin"
    HR_MANAGER = "hr_manager"
    INTERVIEWER = "interviewer"

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

class TokenData(BaseModel):
    email: Optional[str] = None
    role: Optional[str] = None
    company_id: Optional[int] = None

async def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    credentials_exception = HTTPException(
        status_code=401,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            raise credentials_exception
        token_data = TokenData(email=email)
    except JWTError:
        raise credentials_exception
    user = db.query(User).filter(User.email == token_data.email).first()
    if user is None:
        raise credentials_exception
    return user

async def get_current_active_user(current_user: User = Depends(get_current_user)):
    if not current_user.is_active:
        raise HTTPException(status_code=400, detail="Inactive user")
    return current_user

def check_user_role(allowed_roles: List[UserRole]):
    async def role_checker(current_user: User = Depends(get_current_active_user)):
        if current_user.role not in [role.value for role in allowed_roles]:
            raise HTTPException(
                status_code=403,
                detail=f"Operation not permitted. Required roles: {[role.value for role in allowed_roles]}"
            )
        return current_user
    return role_checker

class LoginCredentials(BaseModel):
    email: str
    password: str

@app.post("/login", response_model=Token)
def login(credentials: LoginCredentials, db: Session = Depends(get_db)):
    db_user = db.query(User).filter(User.email == credentials.email).first()
    if not db_user or not verify_password(credentials.password, db_user.hashed_password):
        raise HTTPException(
            status_code=401,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={
            "sub": db_user.email,
            "role": db_user.role,
            "company_id": db_user.company_id
        },
        expires_delta=access_token_expires
    )
    
    # Update last login
    db_user.last_login = datetime.utcnow()
    db.commit()
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user_id": db_user.id,
        "role": db_user.role,
        "company_id": db_user.company_id
    }

@app.post("/candidates/create", response_model=dict)
def create_candidate(candidate: CandidateCreate, db: Session = Depends(get_db)):
    # Create a new candidate instance
    new_candidate = Candidate(
        personalInfo=candidate.personalInfo.dict(),  # Personal Info as JSON
        professionalInfo=candidate.professionalInfo.dict(),  # Professional Info as JSON
        education=[edu.dict() for edu in candidate.education],  # Education as JSON array
        skills=[skill.dict() for skill in candidate.skills],  # Skills as JSON array
        languages=[lang.dict() for lang in candidate.languages],  # Languages as JSON array
        certificates=[cert.dict() for cert in candidate.certificates]  # Certificates as JSON array
    )
    
    # Add the candidate to the session and commit
    db.add(new_candidate)
    db.commit()
    db.refresh(new_candidate)

    # Return a success message with the new candidate ID
    return {"message": "Candidate created successfully", "candidate": new_candidate.id}

@app.put("/candidates/update/{candidate_id}", response_model=dict)
def update_candidate(candidate_id: int, candidate_update: CandidateCreate, db: Session = Depends(get_db)):
    existing_candidate = db.query(Candidate).filter(Candidate.id == candidate_id).first()
    if not existing_candidate:
        raise HTTPException(status_code=404, detail="Candidate not found")
    
    # Update personal info if provided
    if candidate_update.personalInfo:
        existing_candidate.personalInfo = candidate_update.personalInfo.dict()

    # Update professional info if provided
    if candidate_update.professionalInfo:
        existing_candidate.professionalInfo = candidate_update.professionalInfo.dict()

    # Update education if provided
    if candidate_update.education:
        existing_candidate.education = [edu.dict() for edu in candidate_update.education]

    # Update skills if provided
    if candidate_update.skills:
        existing_candidate.skills = [skill.dict() for skill in candidate_update.skills]

    # Update languages if provided
    if candidate_update.languages:
        existing_candidate.languages = [lang.dict() for lang in candidate_update.languages]

    # Update certificates if provided
    if candidate_update.certificates:
        existing_candidate.certificates = [cert.dict() for cert in candidate_update.certificates]

    # Commit the changes
    db.commit()
    db.refresh(existing_candidate)

    return {"message": "Candidate updated successfully", "candidate": existing_candidate.id}

@app.get("/candidates", response_model=List[CandidateResponse])
def get_candidates(db: Session = Depends(get_db)):
    candidates = db.query(Candidate).all()
    return candidates

@app.get("/candidates/{candidate_id}", response_model=CandidateResponse)
def get_candidate_by_id(candidate_id: int, db: Session = Depends(get_db)):
    candidate = db.query(Candidate).filter(Candidate.id == candidate_id).first()
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found")
    return candidate

@app.post("/submit-application", response_model=dict)
def submit_application(candidate: CandidateCreate, db: Session = Depends(get_db)):
    # Create a new candidate instance with open-ended responses
    new_candidate = Candidate(
        personalInfo=candidate.personalInfo.dict(),  # Personal Info as JSON
        professionalInfo=candidate.professionalInfo.dict(),  # Professional Info as JSON
        education=[edu.dict() for edu in candidate.education],  # Education as JSON array
        skills=[skill.dict() for skill in candidate.skills],  # Skills as JSON array
        languages=[lang.dict() for lang in candidate.languages],  # Languages as JSON array
        certificates=[cert.dict() for cert in candidate.certificates],  # Certificates as JSON array
        openEnded=candidate.openEnded.dict(),  # Open-ended responses as JSON
        sentiment_analysis_status="not_evaluated"
    )
    
    # Handle Open-Ended Responses
    open_ended_data = candidate.openEnded.dict()
    
    # Store open-ended responses as part of candidate
    new_candidate.openEnded = open_ended_data

    # Add the candidate to the session and commit
    db.add(new_candidate)
    db.commit()
    db.refresh(new_candidate)
    
    # # Prepare the QA file
    # qaFile = [
        # {
            # "applicant_id": new_candidate.id,
            # "answers": [
                # {
                    # "question": "Why do you want to work with our company?",
                    # "answer": open_ended_data['question1']
                # },
                # {
                    # "question": "Describe a situation where you experienced a major failure and how you handled it.",
                    # "answer": open_ended_data['question2']
                # },
                # {
                    # "question": "What skill or quality do you believe makes you most suitable for this position?",
                    # "answer": open_ended_data['question3']
                # }
            # ]
        # }
    # ]

    data = {
      "applicant_id": 1,
      "answers": [
        {
          "question": "Why do you want to work with our company?",
          "answer": open_ended_data['question1']
        },
        {
          "question": "Describe a situation where you experienced a major failure and how you handled it.",
          "answer": open_ended_data['question2']
        },
        {
          "question": "What skill or quality do you believe makes you most suitable for this position?",
          "answer": open_ended_data['question3']
        }
      ],
      "language": "en"
    }
    
    # Send the combined data as a POST request
    api_url = NLP_SERVICE_API_URL + "/evaluate/"
    post_response = requests.post(api_url, json=data, timeout=240)
    
    print(json.dumps(data, indent=2))
#    print(response.message)
#    print(response.Status)

    # Check if the response from the NLP service contains the score
    if post_response.status_code == 200:
        print("Request sent successfully")
        
        # Parse the JSON response
        response_data = post_response.json()
        
        # Access the score from the response
        score = response_data['Status']
        print(score)
        
        # Now update the sentiment_analysis_status in the database
        new_candidate.sentiment_analysis_status = score
        
        # Commit the changes to the database
        db.commit()
        db.refresh(new_candidate)

        print(f"Sentiment analysis score updated to: {score}")
    else:
        print(f"Failed to send request. Status code: {post_response.status_code} | {post_response}")


    # Return a success message with the new candidate ID
    return {"message": "Application submitted successfully", "candidate_id": new_candidate.id}

@app.get("/emotion-analysis/{candidate_id}", response_model=EmotionAnalysisResponse)
def get_emotion_analysis_by_candidate_id(candidate_id: int, db: Session = Depends(get_db)):
    emotion_analysis = db.query(EmotionAnalysis).filter(EmotionAnalysis.candidateID == candidate_id).first()
    if not emotion_analysis:
        raise HTTPException(status_code=404, detail="Emotion analysis not found")
    
    return emotion_analysis


@app.get("/calculate-suitability-score/{candidate_id}", response_model=float)
def calculate_suitability_score(candidate_id: int, db: Session = Depends(get_db)):
    candidate = get_candidate_by_id(candidate_id, db);
    emotion_analysis = get_emotion_analysis_by_candidate_id(candidate_id, db);
    
    result = (emotion_analysis.overallScore["confidence"] / 100) * 0.4 + 1 * 0.6;
    result = round(result * 100, 2)
    return result;
    
# Initialize database tables
Base.metadata.create_all(bind=engine)
# print(get_password_hash("123"))

# Pydantic Models for Request/Response
class CompanyCreate(BaseModel):
    name: str
    industry: str
    size: str
    location: str
    description: Optional[str] = None
    website: Optional[str] = None
    logo_url: Optional[str] = None

class CompanyResponse(CompanyCreate):
    id: int
    created_at: datetime
    is_active: bool

    class Config:
        from_attributes = True

class DepartmentCreate(BaseModel):
    name: str
    description: Optional[str] = None

class DepartmentResponse(DepartmentCreate):
    id: int
    company_id: int

    class Config:
        from_attributes = True

class JobPostingCreate(BaseModel):
    title: str
    description: str
    requirements: Dict[str, List[str]]
    department_id: int
    budget: Optional[str] = None
    location: Optional[str] = None
    expires_at: Optional[datetime] = None

class JobApplicationSummary(BaseModel):
    id: int
    candidate_id: int
    status: str
    created_at: datetime
    updated_at: datetime
    interview_date: Optional[datetime]
    notes: Optional[str]

    class Config:
        from_attributes = True

class JobPostingResponse(JobPostingCreate):
    id: int
    company_id: int
    status: str
    created_at: datetime
    applications: List[JobApplicationSummary] = []

    class Config:
        from_attributes = True

class UserResponse(BaseModel):
    id: int
    email: str
    role: str
    first_name: str
    last_name: str
    company_id: Optional[int]
    company_name: Optional[str] = None
    is_active: bool
    created_at: datetime
    last_login: Optional[datetime]

    class Config:
        from_attributes = True

# Company Management Endpoints
@app.post("/companies", response_model=CompanyResponse)
async def create_company(
    company: CompanyCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(check_user_role([UserRole.ADMIN]))
):
    db_company = Company(**company.dict())
    db.add(db_company)
    db.commit()
    db.refresh(db_company)
    return db_company

@app.get("/companies", response_model=List[CompanyResponse])
def get_companies(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return db.query(Company).offset(skip).limit(limit).all()

@app.get("/companies/{company_id}", response_model=CompanyResponse)
def get_company(
    company_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    # Check if user has permission to view this company
    if not (
        current_user.role == UserRole.ADMIN.value or 
        (current_user.role == UserRole.HR_MANAGER.value and current_user.company_id == company_id) or
        (current_user.role == UserRole.INTERVIEWER.value and current_user.company_id == company_id)
    ):
        raise HTTPException(
            status_code=403,
            detail="Not authorized to view this company's information"
        )

    company = db.query(Company).filter(Company.id == company_id).first()
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")
    return company

@app.delete("/companies/{company_id}")
async def delete_company(
    company_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(check_user_role([UserRole.ADMIN]))
):
    company = db.query(Company).filter(Company.id == company_id).first()
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")
    
    # Check if company has any associated users
    users = db.query(User).filter(User.company_id == company_id).all()
    if users:
        raise HTTPException(
            status_code=400,
            detail="Cannot delete company with associated users. Please reassign or delete users first."
        )
    
    db.delete(company)
    db.commit()
    return {"message": "Company deleted successfully"}

@app.put("/companies/{company_id}", response_model=CompanyResponse)
async def update_company(
    company_id: int,
    company_update: CompanyCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    # Check if user has permission to update this company
    if not (
        current_user.role == UserRole.ADMIN.value or 
        (current_user.role == UserRole.HR_MANAGER.value and current_user.company_id == company_id)
    ):
        raise HTTPException(
            status_code=403,
            detail="Not authorized to update this company's information"
        )

    company = db.query(Company).filter(Company.id == company_id).first()
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")
    
    update_data = company_update.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(company, field, value)
    
    try:
        db.commit()
        db.refresh(company)
        return company
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))

# Department Management
@app.post("/companies/{company_id}/departments", response_model=DepartmentResponse)
async def create_department(
    company_id: int,
    department: DepartmentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(check_user_role([UserRole.ADMIN, UserRole.HR_MANAGER]))
):
    if current_user.role == UserRole.HR_MANAGER and current_user.company_id != company_id:
        raise HTTPException(status_code=403, detail="Not authorized to manage this company")
    
    if not db.query(Company).filter(Company.id == company_id).first():
        raise HTTPException(status_code=404, detail="Company not found")
    
    db_department = Department(**department.dict(), company_id=company_id)
    db.add(db_department)
    db.commit()
    db.refresh(db_department)
    return db_department

@app.get("/companies/{company_id}/departments", response_model=List[DepartmentResponse])
def get_company_departments(company_id: int, db: Session = Depends(get_db)):
    return db.query(Department).filter(Department.company_id == company_id).all()

@app.put("/departments/{department_id}", response_model=DepartmentResponse)
async def update_department(
    department_id: int,
    department: DepartmentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    db_department = db.query(Department).filter(Department.id == department_id).first()
    if not db_department:
        raise HTTPException(status_code=404, detail="Department not found")
    
    # Check if user has permission to update this department
    if not (
        current_user.role == UserRole.ADMIN.value or 
        (current_user.role == UserRole.HR_MANAGER.value and current_user.company_id == db_department.company_id)
    ):
        raise HTTPException(
            status_code=403,
            detail="Not authorized to update this department"
        )
    
    for field, value in department.dict().items():
        setattr(db_department, field, value)
    
    try:
        db.commit()
        db.refresh(db_department)
        return db_department
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))

@app.delete("/departments/{department_id}")
async def delete_department(
    department_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    db_department = db.query(Department).filter(Department.id == department_id).first()
    if not db_department:
        raise HTTPException(status_code=404, detail="Department not found")
    
    # Check if user has permission to delete this department
    if not (
        current_user.role == UserRole.ADMIN.value or 
        (current_user.role == UserRole.HR_MANAGER.value and current_user.company_id == db_department.company_id)
    ):
        raise HTTPException(
            status_code=403,
            detail="Not authorized to delete this department"
        )
    
    # Check if department has any job postings
    job_postings = db.query(JobPosting).filter(JobPosting.department_id == department_id).all()
    if job_postings:
        raise HTTPException(
            status_code=400,
            detail="Cannot delete department with associated job postings. Please delete or reassign job postings first."
        )
    
    try:
        db.delete(db_department)
        db.commit()
        return {"message": "Department deleted successfully"}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))

# Job Posting Management
@app.post("/companies/{company_id}/job-postings", response_model=JobPostingResponse)
def create_job_posting(company_id: int, job_posting: JobPostingCreate, db: Session = Depends(get_db)):
    if not db.query(Company).filter(Company.id == company_id).first():
        raise HTTPException(status_code=404, detail="Company not found")
    db_job_posting = JobPosting(**job_posting.dict(), company_id=company_id, status="active")
    db.add(db_job_posting)
    db.commit()
    db.refresh(db_job_posting)
    return db_job_posting

@app.get("/companies/{company_id}/job-postings", response_model=List[JobPostingResponse])
def get_company_job_postings(company_id: int, status: Optional[str] = None, db: Session = Depends(get_db)):
    query = db.query(JobPosting).filter(JobPosting.company_id == company_id)
    if status:
        query = query.filter(JobPosting.status == status)
    
    job_postings = query.all()
    
    # Get applications for each job posting
    result = []
    for job in job_postings:
        # Get applications for this job
        applications = (
            db.query(JobApplication)
            .filter(JobApplication.job_posting_id == job.id)
            .all()
        )
        
        # Convert job to dict and add applications
        job_dict = {
            "id": job.id,
            "company_id": job.company_id,
            "department_id": job.department_id,
            "title": job.title,
            "description": job.description,
            "requirements": job.requirements,
            "status": job.status,
            "budget": job.budget,
            "location": job.location,
            "created_at": job.created_at,
            "expires_at": job.expires_at,
            "applications": [
                {
                    "id": app.id,
                    "candidate_id": app.candidate_id,
                    "status": app.status,
                    "created_at": app.created_at,
                    "updated_at": app.updated_at,
                    "interview_date": app.interview_date,
                    "notes": app.notes
                }
                for app in applications
            ]
        }
        result.append(job_dict)
    
    return result

@app.get("/job-postings/{job_id}", response_model=JobPostingResponse)
def get_job_posting(
    job_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    job_posting = db.query(JobPosting).filter(JobPosting.id == job_id).first()
    if not job_posting:
        raise HTTPException(status_code=404, detail="Job posting not found")
    
    # Check if user has permission to view this job posting
    if not (
        current_user.role == UserRole.ADMIN.value or 
        (current_user.role == UserRole.HR_MANAGER.value and current_user.company_id == job_posting.company_id)
    ):
        raise HTTPException(
            status_code=403,
            detail="Not authorized to view this job posting"
        )
    
    return job_posting

@app.put("/job-postings/{job_id}", response_model=JobPostingResponse)
async def update_job_posting(
    job_id: int,
    job_posting: JobPostingCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    # Get the existing job posting
    db_job_posting = db.query(JobPosting).filter(JobPosting.id == job_id).first()
    if not db_job_posting:
        raise HTTPException(status_code=404, detail="Job posting not found")
    
    # Check if user has permission to update this job posting
    if not (
        current_user.role == UserRole.ADMIN.value or 
        (current_user.role == UserRole.HR_MANAGER.value and current_user.company_id == db_job_posting.company_id)
    ):
        raise HTTPException(
            status_code=403,
            detail="Not authorized to update this job posting"
        )
    
    # Update the job posting fields
    for field, value in job_posting.dict().items():
        setattr(db_job_posting, field, value)
    
    try:
        db.commit()
        db.refresh(db_job_posting)
        return db_job_posting
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))

@app.delete("/job-postings/{job_id}")
async def delete_job_posting(
    job_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    # Get the job posting
    job_posting = db.query(JobPosting).filter(JobPosting.id == job_id).first()
    if not job_posting:
        raise HTTPException(status_code=404, detail="Job posting not found")
    
    # Check if user has permission to delete this job posting
    if not (
        current_user.role == UserRole.ADMIN.value or 
        (current_user.role == UserRole.HR_MANAGER.value and current_user.company_id == job_posting.company_id)
    ):
        raise HTTPException(
            status_code=403,
            detail="Not authorized to delete this job posting"
        )
    
    # Check if job posting has any candidates
    candidates = db.query(Candidate).filter(Candidate.job_posting_id == job_id).all()
    if candidates:
        raise HTTPException(
            status_code=400,
            detail="Cannot delete job posting with associated candidates. Please handle candidate applications first."
        )
    
    try:
        db.delete(job_posting)
        db.commit()
        return {"message": "Job posting deleted successfully"}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))

# Enhanced User Management
@app.get("/users", response_model=List[UserResponse])
def get_users(skip: int = 0, limit: int = 100, company_id: Optional[int] = None, db: Session = Depends(get_db)):
    query = db.query(User, Company.name.label('company_name')).outerjoin(Company, User.company_id == Company.id)
    if company_id:
        query = query.filter(User.company_id == company_id)
    
    results = query.offset(skip).limit(limit).all()
    
    # Convert to UserResponse format
    users = []
    for user, company_name in results:
        user_dict = {
            "id": user.id,
            "email": user.email,
            "role": user.role,
            "first_name": user.first_name,
            "last_name": user.last_name,
            "company_id": user.company_id,
            "company_name": company_name,
            "is_active": user.is_active,
            "created_at": user.created_at,
            "last_login": user.last_login
        }
        users.append(user_dict)
    
    return users

@app.get("/users/{user_id}", response_model=UserResponse)
def get_user(user_id: int, db: Session = Depends(get_db)):
    result = db.query(User, Company.name.label('company_name')).outerjoin(Company, User.company_id == Company.id).filter(User.id == user_id).first()
    if not result:
        raise HTTPException(status_code=404, detail="User not found")
    
    user, company_name = result
    return {
        "id": user.id,
        "email": user.email,
        "role": user.role,
        "first_name": user.first_name,
        "last_name": user.last_name,
        "company_id": user.company_id,
        "company_name": company_name,
        "is_active": user.is_active,
        "created_at": user.created_at,
        "last_login": user.last_login
    }

@app.put("/users/{user_id}", response_model=UserResponse)
def update_user(user_id: int, user_update: UserUpdate, db: Session = Depends(get_db)):
    db_user = db.query(User).filter(User.id == user_id).first()
    if not db_user:
        raise HTTPException(status_code=404, detail="User not found")
    
    update_data = user_update.dict(exclude_unset=True)
    
    # Only update password if it's provided and not empty
    if "password" in update_data and update_data["password"]:
        update_data["hashed_password"] = get_password_hash(update_data.pop("password"))
    else:
        update_data.pop("password", None)  # Remove password field if empty
    
    # Update other fields
    for field, value in update_data.items():
        if hasattr(db_user, field):  # Only update fields that exist in the model
            setattr(db_user, field, value)
    
    try:
        db.commit()
        db.refresh(db_user)
        
        # Get company name for response
        company_name = None
        if db_user.company_id:
            company = db.query(Company).filter(Company.id == db_user.company_id).first()
            company_name = company.name if company else None
        
        return {
            "id": db_user.id,
            "email": db_user.email,
            "role": db_user.role,
            "first_name": db_user.first_name,
            "last_name": db_user.last_name,
            "company_id": db_user.company_id,
            "company_name": company_name,
            "is_active": db_user.is_active,
            "created_at": db_user.created_at,
            "last_login": db_user.last_login
        }
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/me", response_model=UserResponse)
async def get_current_user_info(current_user: User = Depends(get_current_active_user)):
    return current_user

@app.get("/companies/{company_id}/candidates", response_model=List[CandidateResponse])
def get_company_candidates(
    company_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(check_user_role([UserRole.ADMIN, UserRole.HR_MANAGER, UserRole.INTERVIEWER]))
):
    candidates = db.query(Candidate).filter(Candidate.company_id == company_id).all()
    return candidates

class JobApplicationCandidate(BaseModel):
    id: int
    personalInfo: dict
    professionalInfo: dict
    education: List[dict]
    skills: List[dict]
    languages: List[dict]
    certificates: List[dict]
    openEnded: dict
    sentiment_analysis_status: Optional[str]

    class Config:
        from_attributes = True

class JobApplicationCreate(BaseModel):
    candidate_id: int
    interview_date: Optional[datetime] = None
    notes: Optional[str] = None

class JobApplicationResponse(BaseModel):
    id: int
    job_posting_id: int
    candidate_id: int
    company_id: int
    status: str
    created_at: datetime
    updated_at: datetime
    interview_date: Optional[datetime]
    meeting_url: Optional[str] = None
    notes: Optional[str]
    candidate: Optional[CandidateResponse]

    class Config:
        from_attributes = True

class ApplicationStatusUpdateRequest(BaseModel):
    status: str
    interview_date: Optional[datetime] = None

# Job Application Management
@app.post("/job-postings/{job_id}/applications", response_model=JobApplicationResponse)
async def create_job_application(
    job_id: int,
    application: JobApplicationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    # Check if job posting exists
    job_posting = db.query(JobPosting).filter(JobPosting.id == job_id).first()
    if not job_posting:
        raise HTTPException(status_code=404, detail="Job posting not found")
    
    # Create new application
    db_application = JobApplication(
        job_posting_id=job_id,
        candidate_id=application.candidate_id,
        interview_date=application.interview_date,
        notes=application.notes
    )
    
    db.add(db_application)
    db.commit()
    db.refresh(db_application)
    return db_application

@app.get("/job-postings/{job_id}/applications", response_model=List[JobApplicationResponse])
async def get_job_applications(
    job_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    # Check if job posting exists and user has permission
    job_posting = db.query(JobPosting).filter(JobPosting.id == job_id).first()
    if not job_posting:
        raise HTTPException(status_code=404, detail="Job posting not found")
    
    if not (
        current_user.role == UserRole.ADMIN.value or 
        (current_user.role == UserRole.HR_MANAGER.value and current_user.company_id == job_posting.company_id)
    ):
        raise HTTPException(
            status_code=403,
            detail="Not authorized to view applications for this job posting"
        )
    
    # Query applications with candidate information
    applications = (
        db.query(JobApplication, Candidate)
        .join(Candidate, JobApplication.candidate_id == Candidate.id)
        .filter(JobApplication.job_posting_id == job_id)
        .all()
    )
    
    # Format the response
    result = []
    for application, candidate in applications:
        app_dict = {
            "id": application.id,
            "job_posting_id": application.job_posting_id,
            "candidate_id": application.candidate_id,
            "status": application.status,
            "created_at": application.created_at,
            "updated_at": application.updated_at,
            "interview_date": application.interview_date,
            "meeting_url": application.meeting_url,
            "notes": application.notes,
            "company_id": job_posting.company_id,  # Add company_id from job_posting
            "candidate": {
                "id": candidate.id,
                "personalInfo": candidate.personalInfo,
                "professionalInfo": candidate.professionalInfo,
                "education": candidate.education,
                "skills": candidate.skills,
                "languages": candidate.languages,
                "certificates": candidate.certificates,
                "openEnded": candidate.openEnded,
                "sentiment_analysis_status": candidate.sentiment_analysis_status
            }
        }
        result.append(app_dict)
    
    return result

@app.get("/job-applications/{application_id}", response_model=JobApplicationResponse)
async def get_job_application(
    application_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    # Query application with candidate information
    application_with_candidate = (
        db.query(JobApplication, Candidate)
        .join(Candidate, JobApplication.candidate_id == Candidate.id)
        .filter(JobApplication.id == application_id)
        .first()
    )
    
    if not application_with_candidate:
        raise HTTPException(status_code=404, detail="Application not found")
    
    application, candidate = application_with_candidate
    
    # Get the job posting to check company
    job_posting = db.query(JobPosting).filter(JobPosting.id == application.job_posting_id).first()
    if not job_posting:
        raise HTTPException(status_code=404, detail="Job posting not found")
    
    # Check if user has permission
    if not (
        current_user.role == UserRole.ADMIN.value or 
        (current_user.role == UserRole.HR_MANAGER.value and current_user.company_id == job_posting.company_id)
    ):
        raise HTTPException(
            status_code=403,
            detail="Not authorized to view this application"
        )
    
    # Format the response
    response = {
        "id": application.id,
        "job_posting_id": application.job_posting_id,
        "candidate_id": application.candidate_id,
        "status": application.status,
        "created_at": application.created_at,
        "updated_at": application.updated_at,
        "interview_date": application.interview_date,
        "meeting_url": application.meeting_url,
        "notes": application.notes,
        "company_id": job_posting.company_id,  # Add company_id from job_posting
        "candidate": {
            "id": candidate.id,
            "personalInfo": candidate.personalInfo,
            "professionalInfo": candidate.professionalInfo,
            "education": candidate.education,
            "skills": candidate.skills,
            "languages": candidate.languages,
            "certificates": candidate.certificates,
            "openEnded": candidate.openEnded,
            "sentiment_analysis_status": candidate.sentiment_analysis_status
        }
    }
    
    return response

@app.put("/job-applications/{application_id}", response_model=JobApplicationResponse)
async def update_job_application(
    application_id: int,
    status: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    application = db.query(JobApplication).filter(JobApplication.id == application_id).first()
    if not application:
        raise HTTPException(status_code=404, detail="Application not found")
    
    # Get the job posting to check company
    job_posting = db.query(JobPosting).filter(JobPosting.id == application.job_posting_id).first()
    if not job_posting:
        raise HTTPException(status_code=404, detail="Job posting not found")
    
    # Check if user has permission
    if not (
        current_user.role == UserRole.ADMIN.value or 
        (current_user.role == UserRole.HR_MANAGER.value and current_user.company_id == job_posting.company_id)
    ):
        raise HTTPException(
            status_code=403,
            detail="Not authorized to update this application"
        )
    
    # Update status
    application.status = status
    db.commit()
    db.refresh(application)
    return application

@app.put("/job-applications/{application_id}/status", response_model=JobApplicationResponse)
async def update_application_status(
    application_id: int,
    update: ApplicationStatusUpdateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Update application status and generate meeting URL if moving to interview_scheduled"""
    status = update.status
    interview_date = update.interview_date
    application = db.query(JobApplication).filter(JobApplication.id == application_id).first()
    if not application:
        raise HTTPException(status_code=404, detail="Application not found")
    
    # Get the job posting to check company
    job_posting = db.query(JobPosting).filter(JobPosting.id == application.job_posting_id).first()
    if not job_posting:
        raise HTTPException(status_code=404, detail="Job posting not found")
    
    # Check if user has permission
    if not (
        current_user.role == UserRole.ADMIN.value or 
        (current_user.role == UserRole.HR_MANAGER.value and current_user.company_id == job_posting.company_id)
    ):
        raise HTTPException(
            status_code=403,
            detail="Not authorized to update this application"
        )
    
    # Update status and interview date
    application.status = status
    if interview_date:
        application.interview_date = interview_date
    
    # Generate meeting URL if status is interview_scheduled
    if status == "interview_scheduled":
        # Generate a unique meeting URL for internal WebRTC system
        meeting_id = str(uuid.uuid4())[:8]
        application.meeting_url = f"http://localhost:3000/meeting/{meeting_id}"
    
    db.commit()
    db.refresh(application)
    
    # Return the updated application with candidate data
    candidate = db.query(Candidate).filter(Candidate.id == application.candidate_id).first()
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found")
    
    return {
        "id": application.id,
        "job_posting_id": application.job_posting_id,
        "candidate_id": application.candidate_id,
        "status": application.status,
        "created_at": application.created_at,
        "updated_at": application.updated_at,
        "interview_date": application.interview_date,
        "meeting_url": application.meeting_url,
        "notes": application.notes,
        "company_id": job_posting.company_id,
        "candidate": {
            "id": candidate.id,
            "personalInfo": candidate.personalInfo,
            "professionalInfo": candidate.professionalInfo,
            "education": candidate.education,
            "skills": candidate.skills,
            "languages": candidate.languages,
            "certificates": candidate.certificates,
            "openEnded": candidate.openEnded,
            "sentiment_analysis_status": candidate.sentiment_analysis_status
        }
    }

# Public Job Posting endpoint
@app.get("/public/job-postings/{job_id}", response_model=JobPostingResponse)
def get_public_job_posting(job_id: int, db: Session = Depends(get_db)):
    job_posting = db.query(JobPosting).filter(JobPosting.id == job_id).first()
    if not job_posting:
        raise HTTPException(status_code=404, detail="Job posting not found")
    return job_posting

# Public Application endpoint
@app.post("/public/submit-application", response_model=dict)
def submit_public_application(candidate: CandidateCreate, background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    # Create a new candidate instance with open-ended responses
    new_candidate = Candidate(
        personalInfo=candidate.personalInfo.dict(),  # Personal Info as JSON
        professionalInfo=candidate.professionalInfo.dict(),  # Professional Info as JSON
        education=[edu.dict() for edu in candidate.education],  # Education as JSON array
        skills=[skill.dict() for skill in candidate.skills],  # Skills as JSON array
        languages=[lang.dict() for lang in candidate.languages],  # Languages as JSON array
        certificates=[cert.dict() for cert in candidate.certificates],  # Certificates as JSON array
        openEnded=candidate.openEnded.dict(),  # Open-ended responses as JSON
        sentiment_analysis_status='not_evaluated',  # Default to not_evaluated
        company_id=candidate.company_id,
        job_posting_id=candidate.job_posting_id,
        status='applied'
    )
    
    # Add the candidate to the session and commit
    db.add(new_candidate)
    db.commit()
    db.refresh(new_candidate)
    
    # Create job application
    db_application = JobApplication(
        job_posting_id=candidate.job_posting_id,
        candidate_id=new_candidate.id,
        status='applied'
    )
    
    db.add(db_application)
    db.commit()
    db.refresh(db_application)

    # Add NLP evaluation to background tasks
    print(f"Adding NLP evaluation for candidate {new_candidate.id} to background tasks.")
    background_tasks.add_task(evaluate_candidate_nlp, new_candidate.id)

    # Return a success message immediately
    return {"message": "Application submitted successfully", "candidate_id": new_candidate.id}

def evaluate_candidate_nlp(candidate_id: int):
    """
    Separate function to handle NLP evaluation in the background.
    It creates its own database session.
    """
    db = SessionLocal()
    try:
        candidate = db.query(Candidate).filter(Candidate.id == candidate_id).first()
        if not candidate:
                print(f"[BACKGROUND_NLP_ERROR] Candidate {candidate_id} not found.")
                return
        
        print(f"[BACKGROUND_NLP] Starting evaluation for candidate: {candidate_id}")
        open_ended_data = candidate.openEnded
        data = {
            "applicant_id": candidate_id,
        "answers": [
            {
            "question": "Why do you want to work with our company?",
                "answer": open_ended_data.get('question1', '')
            },
            {
            "question": "Describe a situation where you experienced a major failure and how you handled it.",
                "answer": open_ended_data.get('question2', '')
            },
            {
            "question": "What skill or quality do you believe makes you most suitable for this position?",
                "answer": open_ended_data.get('question3', '')
            }
        ],
        "language": "en"
        }
            
        api_url = NLP_SERVICE_API_URL + "/evaluate/"
        post_response = requests.post(api_url, json=data, timeout=240)

        if post_response.status_code == 200:
            response_data = post_response.json()
            print(f"[BACKGROUND_NLP_SUCCESS] Candidate {candidate_id} evaluated. Status: {response_data.get('Status')}")
            candidate.sentiment_analysis_status = response_data.get("Status", "evaluation_failed")
        else:
            print(f"[BACKGROUND_NLP_ERROR] NLP service failed for candidate {candidate_id}. Status: {post_response.status_code}, Response: {post_response.text}")
            candidate.sentiment_analysis_status = 'evaluation_failed'
            
        db.commit()
    except Exception as e:
        print(f"[BACKGROUND_NLP_ERROR] An unexpected error occurred for candidate {candidate_id}: {e}")
        db.rollback()
    finally:
        db.close()

@app.post("/candidates/{candidate_id}/evaluate", response_model=dict)
async def trigger_candidate_evaluation(
    candidate_id: int,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user: User = Depends(check_user_role([UserRole.ADMIN, UserRole.HR_MANAGER]))
):
    """Endpoint for HR managers to manually trigger NLP evaluation."""
    
    # First, get the candidate and update their status to 'evaluating'
    candidate = db.query(Candidate).filter(Candidate.id == candidate_id).first()
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found")

    candidate.sentiment_analysis_status = 'evaluating'
    db.commit()
    db.refresh(candidate)

    # Add the NLP evaluation to background tasks
    print(f"Adding background task for NLP evaluation of candidate {candidate_id}")
    background_tasks.add_task(evaluate_candidate_nlp, candidate_id)
    
    return {
        "message": "Evaluation has been started in the background.",
        "candidate_id": candidate_id,
        "status": "evaluating"
    }

@app.post("/meeting/{meeting_id}/emotion-event")
def add_emotion_event(meeting_id: str, event: dict, db: Session = Depends(get_db)):
    # Find the application by meeting_url
    application = db.query(JobApplication).filter(JobApplication.meeting_url.contains(meeting_id)).first()
    if not application:
        raise HTTPException(status_code=404, detail="Application not found for this meeting ID")
    # Find or create the EmotionAnalysis record for this candidate
    emotion_analysis = db.query(EmotionAnalysis).filter(EmotionAnalysis.candidateID == application.candidate_id).first()
    if not emotion_analysis:
        # Create a new record if not exists
        emotion_analysis = EmotionAnalysis(
            candidateID=application.candidate_id,
            overallScore={},
            timelineData=[],
            dominantEmotions=[],
            summary={}
        )
        db.add(emotion_analysis)
        db.commit()
        db.refresh(emotion_analysis)
    # Append the event to timelineData
    timeline = list(emotion_analysis.timelineData or [])
    timeline.append(event)
    emotion_analysis.timelineData = timeline  # Reassign to trigger SQLAlchemy change tracking
    db.commit()
    return {"status": "ok"}

@app.post("/meeting/{meeting_id}/emotion-timeline")
def save_emotion_timeline(meeting_id: str, timeline: dict, db: Session = Depends(get_db)):
    application = db.query(JobApplication).filter(JobApplication.meeting_url.contains(meeting_id)).first()
    if not application:
        raise HTTPException(status_code=404, detail="Application not found for this meeting ID")
    emotion_analysis = db.query(EmotionAnalysis).filter(EmotionAnalysis.candidateID == application.candidate_id).first()
    if not emotion_analysis:
        emotion_analysis = EmotionAnalysis(
            candidateID=application.candidate_id,
            overallScore={},
            timelineData=[],
            dominantEmotions=[],
            summary={}
        )
        db.add(emotion_analysis)
        db.commit()
        db.refresh(emotion_analysis)
    # Save the full timeline
    emotion_analysis.timelineData = timeline["timeline"]
    # Compute summary statistics
    emotions = [event["emotion"] for event in timeline["timeline"] if "emotion" in event]
    from collections import Counter
    if emotions:
        counts = Counter(emotions)
        dominant = counts.most_common(1)[0][0]
        emotion_analysis.dominantEmotions = [{"name": k, "value": v} for k, v in counts.items()]
        emotion_analysis.summary = {"dominantEmotion": dominant}
    db.commit()
    return {"status": "ok"}

@app.post("/analyze")
def analyze_emotion(
    meeting_id: str = Form(...),
    image: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    """
    Receives a meeting_id and an image, analyzes the image for emotion, and saves the result (emotion + timestamp)
    to the timelineData field of the corresponding EmotionAnalysis record for the candidate in that meeting.
    Returns the full timeline.
    """
    try:
        # 1. Find the application by meeting_url
        application = db.query(JobApplication).filter(JobApplication.meeting_url.contains(meeting_id)).first()
        if not application:
            raise HTTPException(status_code=404, detail="Application not found for this meeting ID")
        candidate_id = application.candidate_id

        # 2. Read and process the image
        contents = image.file.read()
        npimg = np.frombuffer(contents, np.uint8)
        frame = cv2.imdecode(npimg, cv2.IMREAD_COLOR)
        if frame is None:
            raise HTTPException(status_code=400, detail="Invalid image data")

        # 3. Analyze emotion using DeepFace
        if DeepFace is None:
            raise HTTPException(status_code=500, detail="DeepFace is not installed on the backend.")
        try:
            result = DeepFace.analyze(frame, actions=['emotion'], enforce_detection=False)
            # DeepFace may return a dict or a list
            if isinstance(result, list):
                dominant_emotion = result[0]['dominant_emotion']
            else:
                dominant_emotion = result['dominant_emotion']
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"DeepFace error: {str(e)}")

        # 4. Get or create EmotionAnalysis record
        emotion_analysis = db.query(EmotionAnalysis).filter(EmotionAnalysis.candidateID == candidate_id).first()
        if not emotion_analysis:
            emotion_analysis = EmotionAnalysis(
                candidateID=candidate_id,
                overallScore={},
                timelineData=[],
                dominantEmotions=[],
                summary={}
            )
            db.add(emotion_analysis)
            db.commit()
            db.refresh(emotion_analysis)

        # 5. Append the new event to timelineData
        timestamp = datetime.utcnow().isoformat()
        timeline = list(emotion_analysis.timelineData or [])
        timeline.append({"timestamp": timestamp, "emotion": dominant_emotion})
        emotion_analysis.timelineData = timeline  # Reassign to trigger SQLAlchemy change tracking
        db.commit()
        db.refresh(emotion_analysis)

        return {"timeline": emotion_analysis.timelineData}
    except HTTPException as e:
        raise e
    except Exception as e:
        return JSONResponse(content={'error': str(e)}, status_code=500)

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description='HR Analytics API Backend')
    parser.add_argument('--https', action='store_true', help='Run with HTTPS (requires SSL certificates)')
    parser.add_argument('--cert', default='cert.pem', help='SSL certificate file path')
    parser.add_argument('--key', default='key.pem', help='SSL key file path')
    args = parser.parse_args()
    
    if args.https:
        print("Starting API server with HTTPS on port 8000")
        print("Make sure you have SSL certificates (cert.pem and key.pem)")
        uvicorn.run(
            app, 
            host="0.0.0.0", 
            port=8000,
            ssl_certfile=args.cert,
            ssl_keyfile=args.key
        )
    else:
        print("Starting API server with HTTP on port 8000")
        print("For HTTPS support, run with --https flag and SSL certificates")
        print("Server will be accessible from other devices on the network")
        uvicorn.run(app, host="0.0.0.0", port=8000)