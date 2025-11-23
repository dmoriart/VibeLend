from typing import Optional
from sqlmodel import Field, SQLModel
from datetime import datetime


class Application(SQLModel, table=True):
    """
    SQLModel for loan applications.
    
    Stores applicant information, credit data, and decision results.
    """
    __tablename__ = "applications"
    
    id: Optional[int] = Field(default=None, primary_key=True)
    name: str = Field(index=True)
    income: float
    score: int  # Credit score
    requested_amount: float
    status: str  # "approved" or "rejected"
    logic_result: str  # The decision message from CreditBrain
    interest_rate: float  # The rate assigned
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Config:
        json_schema_extra = {
            "example": {
                "name": "John Doe",
                "income": 75000.0,
                "score": 720,
                "requested_amount": 250000.0,
                "status": "approved",
                "logic_result": "Application approved: Prime rate (excellent credit)",
                "interest_rate": 5.5
            }
        }
