from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from sqlmodel import SQLModel, create_engine, Session
from contextlib import asynccontextmanager

from app.models.application import Application
from app.services.credit_brain import CreditBrain, CreditDecision


# Database setup
DATABASE_URL = "sqlite:///./vibelend.db"
engine = create_engine(DATABASE_URL, echo=True)


def create_db_and_tables():
    """Create database tables on startup"""
    SQLModel.metadata.create_all(engine)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Lifecycle manager for FastAPI app"""
    # Startup: Create database tables
    create_db_and_tables()
    yield
    # Shutdown: cleanup if needed


# FastAPI app
app = FastAPI(
    title="VibeLend API",
    description="Enterprise Loan Origination System",
    version="1.0.0",
    lifespan=lifespan
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize CreditBrain
credit_brain = CreditBrain()


# Request/Response Models
class LoanApplicationRequest(BaseModel):
    """Request model for loan application"""
    name: str = Field(..., min_length=1, description="Applicant's full name")
    income: float = Field(..., gt=0, description="Annual income in dollars")
    credit_score: int = Field(..., ge=300, le=850, description="Credit score (300-850)")
    requested_amount: float = Field(..., gt=0, description="Requested loan amount")
    
    class Config:
        json_schema_extra = {
            "example": {
                "name": "Jane Smith",
                "income": 85000.0,
                "credit_score": 720,
                "requested_amount": 300000.0
            }
        }


class LoanApplicationResponse(BaseModel):
    """Response model for loan application"""
    application_id: int
    approved: bool
    rate: float
    message: str
    
    class Config:
        json_schema_extra = {
            "example": {
                "application_id": 1,
                "approved": True,
                "rate": 5.5,
                "message": "Application approved: Prime rate (excellent credit)"
            }
        }


@app.get("/")
async def root():
    """Health check endpoint"""
    return {
        "service": "VibeLend API",
        "status": "operational",
        "version": "1.0.0"
    }


@app.post("/apply", response_model=LoanApplicationResponse)
async def apply_for_loan(application: LoanApplicationRequest):
    """
    Submit a loan application.
    
    Evaluates the application using CreditBrain and stores the result in the database.
    
    Args:
        application: LoanApplicationRequest with applicant data
        
    Returns:
        LoanApplicationResponse with decision and application ID
    """
    try:
        # Run credit decision logic
        decision: CreditDecision = credit_brain.evaluate(
            credit_score=application.credit_score,
            income=application.income,
            requested_amount=application.requested_amount
        )
        
        # Create database record
        db_application = Application(
            name=application.name,
            income=application.income,
            score=application.credit_score,
            requested_amount=application.requested_amount,
            status="approved" if decision.approved else "rejected",
            logic_result=decision.message,
            interest_rate=decision.rate
        )
        
        # Save to database
        with Session(engine) as session:
            session.add(db_application)
            session.commit()
            session.refresh(db_application)
            
            # Return response
            return LoanApplicationResponse(
                application_id=db_application.id,
                approved=decision.approved,
                rate=decision.rate,
                message=decision.message
            )
    
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error processing application: {str(e)}"
        )


@app.get("/applications/{application_id}")
async def get_application(application_id: int):
    """
    Retrieve a loan application by ID.
    
    Args:
        application_id: ID of the application to retrieve
        
    Returns:
        Application data
    """
    with Session(engine) as session:
        application = session.get(Application, application_id)
        if not application:
            raise HTTPException(status_code=404, detail="Application not found")
        return application
