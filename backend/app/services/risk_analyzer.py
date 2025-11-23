from typing import List, Dict
from pydantic import BaseModel


class RiskAlert(BaseModel):
    """Alert model for risk warnings"""
    alert_type: str
    severity: str  # "low", "medium", "high", "critical"
    message: str
    loan_id: int
    applicant_name: str


class RiskAnalysis(BaseModel):
    """Risk analysis result for a loan"""
    loan_id: int
    risk_score: int  # 0-100
    risk_level: str  # "low", "medium", "high"
    alerts: List[RiskAlert]


class RiskAnalyzer:
    """
    Risk analysis engine for continuous credit monitoring.
    
    Calculates risk scores and generates early warning alerts
    for loan portfolio monitoring.
    """
    
    # Risk thresholds
    LOW_RISK_MAX = 30
    MEDIUM_RISK_MAX = 60
    HIGH_RISK_MIN = 61
    
    # Credit score weights
    CREDIT_SCORE_WEIGHT = 0.40
    DTI_WEIGHT = 0.30
    RATE_WEIGHT = 0.20
    STATUS_WEIGHT = 0.10
    
    def analyze_loan(
        self,
        loan_id: int,
        applicant_name: str,
        credit_score: int,
        income: float,
        requested_amount: float,
        interest_rate: float,
        status: str
    ) -> RiskAnalysis:
        """
        Analyze a loan and calculate risk score with alerts.
        
        Args:
            loan_id: Loan application ID
            applicant_name: Applicant's name
            credit_score: Credit score (300-850)
            income: Annual income
            requested_amount: Requested loan amount
            interest_rate: Assigned interest rate
            status: Loan status ("approved" or "rejected")
            
        Returns:
            RiskAnalysis with score, level, and alerts
        """
        alerts = []
        risk_points = 0
        
        # 1. Credit Score Risk (40% weight)
        credit_risk = self._calculate_credit_risk(credit_score)
        risk_points += credit_risk
        
        if credit_score < 550:
            alerts.append(RiskAlert(
                alert_type="CRITICAL_CREDIT",
                severity="critical",
                message=f"Credit score {credit_score} is below minimum threshold",
                loan_id=loan_id,
                applicant_name=applicant_name
            ))
        elif credit_score < 620:
            alerts.append(RiskAlert(
                alert_type="BORDERLINE_CREDIT",
                severity="high",
                message=f"Credit score {credit_score} is in borderline range",
                loan_id=loan_id,
                applicant_name=applicant_name
            ))
        
        # 2. DTI Ratio Risk (30% weight)
        max_loan = income * 0.35 * 5  # Max allowed based on DTI
        dti_percentage = (requested_amount / max_loan * 100) if max_loan > 0 else 100
        dti_risk = self._calculate_dti_risk(dti_percentage)
        risk_points += dti_risk
        
        if dti_percentage > 80:
            alerts.append(RiskAlert(
                alert_type="HIGH_DTI",
                severity="high",
                message=f"DTI ratio at {dti_percentage:.1f}% of maximum threshold",
                loan_id=loan_id,
                applicant_name=applicant_name
            ))
        elif dti_percentage > 60:
            alerts.append(RiskAlert(
                alert_type="ELEVATED_DTI",
                severity="medium",
                message=f"DTI ratio at {dti_percentage:.1f}% approaching limits",
                loan_id=loan_id,
                applicant_name=applicant_name
            ))
        
        # 3. Interest Rate Risk (20% weight)
        rate_risk = self._calculate_rate_risk(interest_rate)
        risk_points += rate_risk
        
        if interest_rate >= 12.0:
            alerts.append(RiskAlert(
                alert_type="SUBPRIME_RATE",
                severity="medium",
                message=f"Subprime interest rate assigned ({interest_rate}%)",
                loan_id=loan_id,
                applicant_name=applicant_name
            ))
        
        # 4. Loan Status Risk (10% weight)
        status_risk = self._calculate_status_risk(status)
        risk_points += status_risk
        
        if status == "rejected":
            alerts.append(RiskAlert(
                alert_type="REJECTED_APPLICATION",
                severity="critical",
                message="Application was rejected by CreditBrain",
                loan_id=loan_id,
                applicant_name=applicant_name
            ))
        
        # 5. Large Loan Alert (informational)
        if requested_amount > 500000:
            alerts.append(RiskAlert(
                alert_type="LARGE_LOAN",
                severity="medium",
                message=f"Large loan amount: ${requested_amount:,.0f}",
                loan_id=loan_id,
                applicant_name=applicant_name
            ))
        
        # Determine risk level
        risk_level = self._get_risk_level(risk_points)
        
        return RiskAnalysis(
            loan_id=loan_id,
            risk_score=min(100, int(risk_points)),
            risk_level=risk_level,
            alerts=alerts
        )
    
    def _calculate_credit_risk(self, credit_score: int) -> float:
        """Calculate risk points from credit score (0-40 points)"""
        if credit_score < 550:
            return 40
        elif credit_score < 620:
            return 25
        elif credit_score <= 700:
            return 15
        else:
            return 0
    
    def _calculate_dti_risk(self, dti_percentage: float) -> float:
        """Calculate risk points from DTI ratio (0-30 points)"""
        if dti_percentage > 80:
            return 30
        elif dti_percentage > 60:
            return 20
        elif dti_percentage > 40:
            return 10
        else:
            return 0
    
    def _calculate_rate_risk(self, interest_rate: float) -> float:
        """Calculate risk points from interest rate (0-20 points)"""
        if interest_rate >= 12.0:
            return 20
        elif interest_rate >= 8.0:
            return 10
        else:
            return 0
    
    def _calculate_status_risk(self, status: str) -> float:
        """Calculate risk points from loan status (0-10 points)"""
        return 10 if status == "rejected" else 0
    
    def _get_risk_level(self, risk_points: float) -> str:
        """Determine risk level from points"""
        if risk_points >= self.HIGH_RISK_MIN:
            return "high"
        elif risk_points >= self.LOW_RISK_MAX:
            return "medium"
        else:
            return "low"
