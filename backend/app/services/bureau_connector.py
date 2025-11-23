from faker import Faker
from faker_credit_score import CreditScore
from pydantic import BaseModel, Field
from typing import Optional
import random


class CreditReport(BaseModel):
    """Mock credit bureau report"""
    ssn: str
    full_name: str
    date_of_birth: str
    address: str
    credit_score: int = Field(..., ge=300, le=850)
    annual_income: float = Field(..., gt=0)
    employment_status: str
    employer_name: Optional[str] = None
    debt_to_income_ratio: float
    existing_debt: float
    revolving_credit_utilization: float
    number_of_accounts: int
    delinquent_accounts: int
    bankruptcies: int
    inquiries_last_6_months: int


class BureauConnector:
    """
    Mock credit bureau connector using Faker.
    
    Simulates pulling credit reports from a credit bureau
    for loan application processing.
    """
    
    def __init__(self, seed: Optional[int] = None):
        """
        Initialize the bureau connector.
        
        Args:
            seed: Optional seed for reproducible fake data
        """
        self.fake = Faker()
        if seed:
            Faker.seed(seed)
            random.seed(seed)
        
        # Add credit score provider
        self.fake.add_provider(CreditScore)
    
    def pull_credit_report(
        self, 
        ssn: Optional[str] = None,
        full_name: Optional[str] = None
    ) -> CreditReport:
        """
        Pull a mock credit report for an applicant.
        
        Args:
            ssn: Optional SSN (generated if not provided)
            full_name: Optional name (generated if not provided)
            
        Returns:
            CreditReport with applicant's financial data
        """
        # Generate personal information
        if not full_name:
            full_name = self.fake.name()
        
        if not ssn:
            ssn = self.fake.ssn()
        
        # Generate credit score (weighted distribution)
        # 10% poor (300-549), 25% fair (550-619), 40% good (620-699), 25% excellent (700-850)
        score_category = random.choices(
            ['poor', 'fair', 'good', 'excellent'],
            weights=[10, 25, 40, 25],
            k=1
        )[0]
        
        if score_category == 'poor':
            credit_score = random.randint(300, 549)
        elif score_category == 'fair':
            credit_score = random.randint(550, 619)
        elif score_category == 'good':
            credit_score = random.randint(620, 699)
        else:  # excellent
            credit_score = random.randint(700, 850)
        
        # Generate income based on credit score (correlation)
        if credit_score < 550:
            income = random.uniform(25000, 50000)
        elif credit_score < 620:
            income = random.uniform(40000, 70000)
        elif credit_score < 700:
            income = random.uniform(60000, 100000)
        else:
            income = random.uniform(80000, 200000)
        
        # Generate employment status
        employment_status = random.choices(
            ['Full-time', 'Part-time', 'Self-employed', 'Unemployed'],
            weights=[70, 15, 10, 5],
            k=1
        )[0]
        
        employer_name = None
        if employment_status in ['Full-time', 'Part-time']:
            employer_name = self.fake.company()
        
        # Generate debt information
        # Lower credit scores tend to have higher DTI
        if credit_score < 550:
            dti_ratio = random.uniform(0.40, 0.60)
        elif credit_score < 620:
            dti_ratio = random.uniform(0.30, 0.45)
        elif credit_score < 700:
            dti_ratio = random.uniform(0.20, 0.35)
        else:
            dti_ratio = random.uniform(0.10, 0.25)
        
        existing_debt = income * dti_ratio
        
        # Credit utilization (percentage)
        utilization = random.uniform(0.20, 0.80) if credit_score < 620 else random.uniform(0.10, 0.40)
        
        # Number of accounts
        num_accounts = random.randint(3, 15)
        
        # Delinquent accounts (inversely related to credit score)
        if credit_score < 550:
            delinquent = random.randint(1, 4)
        elif credit_score < 620:
            delinquent = random.randint(0, 2)
        else:
            delinquent = 0
        
        # Bankruptcies
        bankruptcies = 1 if credit_score < 500 and random.random() < 0.3 else 0
        
        # Recent inquiries
        inquiries = random.randint(0, 8)
        
        return CreditReport(
            ssn=ssn,
            full_name=full_name,
            date_of_birth=self.fake.date_of_birth(minimum_age=18, maximum_age=75).isoformat(),
            address=self.fake.address().replace('\n', ', '),
            credit_score=credit_score,
            annual_income=round(income, 2),
            employment_status=employment_status,
            employer_name=employer_name,
            debt_to_income_ratio=round(dti_ratio, 3),
            existing_debt=round(existing_debt, 2),
            revolving_credit_utilization=round(utilization, 3),
            number_of_accounts=num_accounts,
            delinquent_accounts=delinquent,
            bankruptcies=bankruptcies,
            inquiries_last_6_months=inquiries
        )
    
    def generate_test_applicant(self) -> CreditReport:
        """
        Generate a test applicant for testing purposes.
        
        Returns:
            CreditReport for a random applicant
        """
        return self.pull_credit_report()
