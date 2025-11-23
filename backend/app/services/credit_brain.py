from pydantic import BaseModel
from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from .bureau_connector import CreditReport


class CreditDecision(BaseModel):
    """Pydantic model for credit decision response"""
    approved: bool
    rate: float
    message: str


class CreditBrain:
    """
    Core credit decision engine for VibeLend.
    
    Evaluates loan applications based on credit score, income, and requested amount.
    """
    
    PRIME_RATE = 5.5
    SUBPRIME_RATE = 12.0
    DTI_MULTIPLIER = 0.35
    DTI_YEARS = 5
    
    def evaluate(
        self, 
        credit_score: int, 
        income: float, 
        requested_amount: float
    ) -> CreditDecision:
        """
        Evaluate a loan application and return a credit decision.
        
        Rules:
        - If score < 550: Reject immediately
        - If score > 700: Approve with Prime Rate (5.5%)
        - If requested_amount > income * 0.35 * 5: Reject for High DTI
        - Otherwise: Approve with Subprime Rate (12%)
        
        Args:
            credit_score: Applicant's credit score
            income: Applicant's annual income
            requested_amount: Requested loan amount
            
        Returns:
            CreditDecision with approval status, interest rate, and message
        """
        # Rule 1: Reject if credit score too low
        if credit_score < 550:
            return CreditDecision(
                approved=False,
                rate=0.0,
                message="Application rejected: Credit score below minimum threshold (550)"
            )
        
        # Rule 2: Approve with prime rate for excellent credit
        if credit_score > 700:
            return CreditDecision(
                approved=True,
                rate=self.PRIME_RATE,
                message="Application approved: Prime rate (excellent credit)"
            )
        
        # Rule 3: Check debt-to-income ratio
        max_loan_amount = income * self.DTI_MULTIPLIER * self.DTI_YEARS
        if requested_amount > max_loan_amount:
            return CreditDecision(
                approved=False,
                rate=0.0,
                message=f"Application rejected: High debt-to-income ratio (max loan: ${max_loan_amount:,.2f})"
            )
        
        # Rule 4: Approve with subprime rate for fair credit
        return CreditDecision(
            approved=True,
            rate=self.SUBPRIME_RATE,
            message="Application approved: Subprime rate (fair credit)"
        )
    
    def evaluate_credit_report(
        self,
        credit_report: 'CreditReport',
        requested_amount: float
    ) -> CreditDecision:
        """
        Evaluate a loan application using a credit bureau report.
        
        This method accepts a CreditReport object from the bureau connector
        instead of raw credit score and income values.
        
        Args:
            credit_report: CreditReport from bureau connector
            requested_amount: Requested loan amount
            
        Returns:
            CreditDecision with approval status, interest rate, and message
        """
        return self.evaluate(
            credit_score=credit_report.credit_score,
            income=credit_report.annual_income,
            requested_amount=requested_amount
        )

