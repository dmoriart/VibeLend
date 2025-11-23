from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from sqlmodel import SQLModel, create_engine, Session
from contextlib import asynccontextmanager
from typing import Optional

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


@app.get("/applications")
async def list_applications(
    status: Optional[str] = None,
    sort_by: str = "created_at",
    order: str = "desc"
):
    """
    List all loan applications with optional filtering and sorting.
    
    Args:
        status: Filter by status ('approved' or 'rejected')
        sort_by: Field to sort by (created_at, score, income, requested_amount)
        order: Sort order ('asc' or 'desc')
        
    Returns:
        List of applications
    """
    from sqlmodel import select, col
    
    with Session(engine) as session:
        # Base query
        statement = select(Application)
        
        # Apply status filter if provided
        if status:
            statement = statement.where(Application.status == status)
        
        # Apply sorting
        sort_column = getattr(Application, sort_by, Application.created_at)
        if order == "desc":
            statement = statement.order_by(col(sort_column).desc())
        else:
            statement = statement.order_by(sort_column)
        
        applications = session.exec(statement).all()
        return applications


@app.get("/applications/stats")
async def get_application_stats():
    """
    Get application statistics for dashboard.
    
    Returns:
        Statistics including total count, approval rate, average rates, etc.
    """
    from sqlmodel import select, func
    
    with Session(engine) as session:
        # Total applications
        total = session.exec(select(func.count(Application.id))).one()
        
        # Approved applications
        approved = session.exec(
            select(func.count(Application.id))
            .where(Application.status == "approved")
        ).one()
        
        # Rejected applications
        rejected = session.exec(
            select(func.count(Application.id))
            .where(Application.status == "rejected")
        ).one()
        
        # Average interest rate for approved loans
        avg_rate = session.exec(
            select(func.avg(Application.interest_rate))
            .where(Application.status == "approved")
        ).one() or 0
        
        # Total loan amount requested
        total_requested = session.exec(
            select(func.sum(Application.requested_amount))
        ).one() or 0
        
        # Average credit score
        avg_score = session.exec(
            select(func.avg(Application.score))
        ).one() or 0
        
        return {
            "total_applications": total,
            "approved": approved,
            "rejected": rejected,
            "approval_rate": round((approved / total * 100) if total > 0 else 0, 2),
            "average_interest_rate": round(avg_rate, 2),
            "total_requested_amount": round(total_requested, 2),
            "average_credit_score": round(avg_score, 0)
        }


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


@app.post("/applications/{application_id}/pull-credit-report")
async def pull_credit_report_for_application(application_id: int):
    """
    Pull a credit report from the bureau for an existing application.
    
    This simulates pulling a credit report from a credit bureau using
    the applicant's name. The report is returned but not stored.
    
    Args:
        application_id: ID of the application
        
    Returns:
        Credit report data
    """
    from app.services.bureau_connector import BureauConnector
    
    with Session(engine) as session:
        application = session.get(Application, application_id)
        if not application:
            raise HTTPException(status_code=404, detail="Application not found")
        
        # Initialize bureau connector
        bureau = BureauConnector()
        
        # Pull credit report using applicant's name
        credit_report = bureau.pull_credit_report(full_name=application.name)
        
        return {
            "application_id": application_id,
            "applicant_name": application.name,
            "credit_report": credit_report.dict(),
            "note": "This is a simulated credit report pulled from mock bureau"
        }


# ============================================================================
# DOCUMENT PROCESSING ENDPOINTS (OCR)
# ============================================================================

from fastapi import UploadFile, File
from app.services.document_processor import DocumentProcessor

# Initialize document processor
document_processor = DocumentProcessor()


@app.post("/documents/process-id")
async def process_id_document(file: UploadFile = File(...)):
    """
    Process an ID document and extract name using OCR.
    
    Args:
        file: Uploaded image file (ID, driver's license, etc.)
        
    Returns:
        Extracted name and confidence score
    """
    try:
        # Read file bytes
        contents = await file.read()
        
        # Process with OCR
        result = document_processor.extract_from_id(contents)
        
        return result.dict()
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing document: {str(e)}")


@app.post("/documents/process-paystub")
async def process_paystub_document(file: UploadFile = File(...)):
    """
    Process a paystub document and extract income using OCR.
    
    Args:
        file: Uploaded image file (paystub, income statement, etc.)
        
    Returns:
        Extracted income and confidence score
    """
    try:
        # Read file bytes
        contents = await file.read()
        
        # Process with OCR
        result = document_processor.extract_from_paystub(contents)
        
        return result.dict()
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing document: {str(e)}")


@app.post("/documents/upload")
async def upload_and_process_document(
    file: UploadFile = File(...),
    document_type: str = "id"
):
    """
    Upload and process a document (ID or paystub).
    
    Args:
        file: Uploaded image file
        document_type: Type of document ("id" or "paystub")
        
    Returns:
        Extracted data and confidence score
    """
    try:
        # Read file bytes
        contents = await file.read()
        
        # Process based on document type
        if document_type.lower() == "id":
            result = document_processor.extract_from_id(contents)
        elif document_type.lower() == "paystub":
            result = document_processor.extract_from_paystub(contents)
        else:
            raise HTTPException(status_code=400, detail="Invalid document type. Must be 'id' or 'paystub'")
        
        return result.dict()
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing document: {str(e)}")


from app.services.risk_analyzer import RiskAnalyzer

# Initialize risk analyzer
risk_analyzer = RiskAnalyzer()


@app.get("/monitoring/portfolio")
async def get_portfolio_health():
    """
    Get portfolio health metrics and risk distribution.
    
    Returns:
        Portfolio statistics including total value, risk distribution,
        average risk score, and alert counts
    """
    from sqlmodel import select, func
    
    with Session(engine) as session:
        # Get all applications
        applications = session.exec(select(Application)).all()
        
        if not applications:
            return {
                "total_portfolio_value": 0,
                "total_loans": 0,
                "risk_distribution": {"low": 0, "medium": 0, "high": 0},
                "average_risk_score": 0,
                "total_alerts": 0,
                "critical_alerts": 0
            }
        
        # Analyze all loans
        risk_low = 0
        risk_medium = 0
        risk_high = 0
        total_risk_score = 0
        total_alerts = 0
        critical_alerts = 0
        total_value = 0
        
        for app in applications:
            analysis = risk_analyzer.analyze_loan(
                loan_id=app.id,
                applicant_name=app.name,
                credit_score=app.score,
                income=app.income,
                requested_amount=app.requested_amount,
                interest_rate=app.interest_rate,
                status=app.status
            )
            
            total_risk_score += analysis.risk_score
            total_alerts += len(analysis.alerts)
            critical_alerts += sum(1 for alert in analysis.alerts if alert.severity == "critical")
            
            if app.status == "approved":
                total_value += app.requested_amount
            
            if analysis.risk_level == "low":
                risk_low += 1
            elif analysis.risk_level == "medium":
                risk_medium += 1
            else:
                risk_high += 1
        
        return {
            "total_portfolio_value": round(total_value, 2),
            "total_loans": len(applications),
            "risk_distribution": {
                "low": risk_low,
                "medium": risk_medium,
                "high": risk_high
            },
            "average_risk_score": round(total_risk_score / len(applications), 1),
            "total_alerts": total_alerts,
            "critical_alerts": critical_alerts
        }


@app.get("/monitoring/alerts")
async def get_active_alerts():
    """
    Get all active alerts across the portfolio.
    
    Returns:
        List of all alerts with loan details
    """
    from sqlmodel import select
    
    with Session(engine) as session:
        applications = session.exec(select(Application)).all()
        
        all_alerts = []
        for app in applications:
            analysis = risk_analyzer.analyze_loan(
                loan_id=app.id,
                applicant_name=app.name,
                credit_score=app.score,
                income=app.income,
                requested_amount=app.requested_amount,
                interest_rate=app.interest_rate,
                status=app.status
            )
            
            for alert in analysis.alerts:
                all_alerts.append({
                    **alert.dict(),
                    "credit_score": app.score,
                    "requested_amount": app.requested_amount,
                    "risk_score": analysis.risk_score,
                    "risk_level": analysis.risk_level
                })
        
        # Sort by severity (critical first)
        severity_order = {"critical": 0, "high": 1, "medium": 2, "low": 3}
        all_alerts.sort(key=lambda x: severity_order.get(x["severity"], 999))
        
        return all_alerts


@app.get("/monitoring/watchlist")
async def get_watchlist():
    """
    Get high-risk loans that require review.
    
    Returns:
        List of loans with risk score >= 60, sorted by risk descending
    """
    from sqlmodel import select
    
    with Session(engine) as session:
        applications = session.exec(select(Application)).all()
        
        watchlist = []
        for app in applications:
            analysis = risk_analyzer.analyze_loan(
                loan_id=app.id,
                applicant_name=app.name,
                credit_score=app.score,
                income=app.income,
                requested_amount=app.requested_amount,
                interest_rate=app.interest_rate,
                status=app.status
            )
            
            # Only include high-risk loans
            if analysis.risk_level == "high":
                watchlist.append({
                    "id": app.id,
                    "name": app.name,
                    "credit_score": app.score,
                    "income": app.income,
                    "requested_amount": app.requested_amount,
                    "status": app.status,
                    "interest_rate": app.interest_rate,
                    "created_at": app.created_at,
                    "risk_score": analysis.risk_score,
                    "risk_level": analysis.risk_level,
                    "alert_count": len(analysis.alerts),
                    "alerts": [alert.dict() for alert in analysis.alerts]
                })
        
        # Sort by risk score descending
        watchlist.sort(key=lambda x: x["risk_score"], reverse=True)
        
        return watchlist


@app.get("/monitoring/trends")
async def get_risk_trends():
    """
    Get risk trend data for visualization.
    
    Returns:
        Data for charts including risk distribution and status breakdown
    """
    from sqlmodel import select
    
    with Session(engine) as session:
        applications = session.exec(select(Application)).all()
        
        if not applications:
            return {
                "risk_distribution": [],
                "status_breakdown": {"approved": 0, "rejected": 0},
                "risk_by_score_range": []
            }
        
        # Risk distribution for pie chart
        risk_counts = {"low": 0, "medium": 0, "high": 0}
        status_counts = {"approved": 0, "rejected": 0}
        score_ranges = {
            "300-549": 0,
            "550-619": 0,
            "620-699": 0,
            "700-850": 0
        }
        
        for app in applications:
            analysis = risk_analyzer.analyze_loan(
                loan_id=app.id,
                applicant_name=app.name,
                credit_score=app.score,
                income=app.income,
                requested_amount=app.requested_amount,
                interest_rate=app.interest_rate,
                status=app.status
            )
            
            risk_counts[analysis.risk_level] += 1
            status_counts[app.status] += 1
            
            # Score range bucketing
            if app.score < 550:
                score_ranges["300-549"] += 1
            elif app.score < 620:
                score_ranges["550-619"] += 1
            elif app.score < 700:
                score_ranges["620-699"] += 1
            else:
                score_ranges["700-850"] += 1
        
        return {
            "risk_distribution": [
                {"level": "Low", "count": risk_counts["low"]},
                {"level": "Medium", "count": risk_counts["medium"]},
                {"level": "High", "count": risk_counts["high"]}
            ],
            "status_breakdown": status_counts,
            "risk_by_score_range": [
                {"range": k, "count": v} for k, v in score_ranges.items()
            ]
        }

