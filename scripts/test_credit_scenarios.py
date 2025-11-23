#!/usr/bin/env python3
"""
Test script for VibeLend Credit Decision System.

Generates 10 fake applicants using the mock credit bureau
and evaluates their loan applications.
"""

import sys
import os

# Add backend to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'backend'))

from app.services.bureau_connector import BureauConnector
from app.services.credit_brain import CreditBrain
import random


def format_currency(amount):
    """Format amount as currency"""
    return f"${amount:,.2f}"


def main():
    """Generate 10 fake applicants and test credit decisions"""
    
    print("=" * 80)
    print("VibeLend Credit Decision Test - Mock Bureau Simulation")
    print("=" * 80)
    print()
    
    # Initialize bureau connector and credit brain
    bureau = BureauConnector()
    credit_brain = CreditBrain()
    
    # Track statistics
    approved_count = 0
    rejected_count = 0
    prime_rate_count = 0
    subprime_rate_count = 0
    
    print(f"{'#':<4} {'Name':<25} {'Score':<7} {'Income':<12} {'Requested':<12} {'Decision':<12} {'Rate':<6} {'Reason'}")
    print("-" * 120)
    
    # Generate 10 test applicants
    for i in range(1, 11):
        # Pull credit report from bureau
        credit_report = bureau.pull_credit_report()
        
        # Generate random loan request amount ($50k - $500k)
        requested_amount = random.randint(50, 500) * 1000
        
        # Evaluate the application
        decision = credit_brain.evaluate_credit_report(
            credit_report=credit_report,
            requested_amount=requested_amount
        )
        
        # Track statistics
        if decision.approved:
            approved_count += 1
            if decision.rate == CreditBrain.PRIME_RATE:
                prime_rate_count += 1
            else:
                subprime_rate_count += 1
        else:
            rejected_count += 1
        
        # Format decision
        decision_text = "✅ APPROVED" if decision.approved else "❌ REJECTED"
        rate_text = f"{decision.rate}%" if decision.approved else "N/A"
        
        # Truncate reason for display
        reason = decision.message.replace("Application ", "")
        if len(reason) > 40:
            reason = reason[:37] + "..."
        
        # Print result
        print(f"{i:<4} {credit_report.full_name[:24]:<25} {credit_report.credit_score:<7} "
              f"{format_currency(credit_report.annual_income):<12} "
              f"{format_currency(requested_amount):<12} "
              f"{decision_text:<12} {rate_text:<6} {reason}")
    
    # Print summary statistics
    print("-" * 120)
    print()
    print("=" * 80)
    print("SUMMARY STATISTICS")
    print("=" * 80)
    print(f"Total Applications:    {10}")
    print(f"✅ Approved:           {approved_count} ({approved_count/10*100:.1f}%)")
    print(f"❌ Rejected:           {rejected_count} ({rejected_count/10*100:.1f}%)")
    print()
    if approved_count > 0:
        print(f"Prime Rate (5.5%):     {prime_rate_count}")
        print(f"Subprime Rate (12%):   {subprime_rate_count}")
    print()
    
    # Show detailed credit report for first applicant
    print("=" * 80)
    print("SAMPLE DETAILED CREDIT REPORT (First Applicant)")
    print("=" * 80)
    first_report = bureau.pull_credit_report()
    print(f"Full Name:                {first_report.full_name}")
    print(f"SSN:                      {first_report.ssn}")
    print(f"Date of Birth:            {first_report.date_of_birth}")
    print(f"Address:                  {first_report.address}")
    print(f"Credit Score:             {first_report.credit_score}")
    print(f"Annual Income:            {format_currency(first_report.annual_income)}")
    print(f"Employment Status:        {first_report.employment_status}")
    if first_report.employer_name:
        print(f"Employer:                 {first_report.employer_name}")
    print(f"Debt-to-Income Ratio:     {first_report.debt_to_income_ratio*100:.1f}%")
    print(f"Existing Debt:            {format_currency(first_report.existing_debt)}")
    print(f"Credit Utilization:       {first_report.revolving_credit_utilization*100:.1f}%")
    print(f"Number of Accounts:       {first_report.number_of_accounts}")
    print(f"Delinquent Accounts:      {first_report.delinquent_accounts}")
    print(f"Bankruptcies:             {first_report.bankruptcies}")
    print(f"Recent Inquiries (6mo):   {first_report.inquiries_last_6_months}")
    print()


if __name__ == "__main__":
    main()
