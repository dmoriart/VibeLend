import re
import pytesseract
from PIL import Image
from pydantic import BaseModel, Field
from typing import Optional, Dict
from io import BytesIO


class ExtractedData(BaseModel):
    """Model for data extracted from documents"""
    success: bool
    confidence: float = Field(..., ge=0.0, le=100.0)
    name: Optional[str] = None
    income: Optional[float] = None
    raw_text: Optional[str] = None
    message: str


class DocumentProcessor:
    """
    OCR document processor using Tesseract.
    
    Extracts structured data from ID and paystub images.
    """
    
    def __init__(self):
        """Initialize document processor"""
        pass
    
    def extract_text_from_image(self, image_bytes: bytes) -> str:
        """
        Extract text from image using OCR.
        
        Args:
            image_bytes: Image file bytes
            
        Returns:
            Extracted text string
        """
        try:
            image = Image.open(BytesIO(image_bytes))
            text = pytesseract.image_to_string(image)
            return text
        except Exception as e:
            raise ValueError(f"Failed to process image: {str(e)}")
    
    def extract_from_id(self, image_bytes: bytes) -> ExtractedData:
        """
        Extract name from driver's license or ID.
        
        Args:
            image_bytes: ID image file bytes
            
        Returns:
            ExtractedData with name and confidence
        """
        try:
            # Extract text from image
            text = self.extract_text_from_image(image_bytes)
            
            if not text.strip():
                return ExtractedData(
                    success=False,
                    confidence=0.0,
                    raw_text="",
                    message="No text detected in image"
                )
            
            # Try to extract name using various patterns
            name = None
            confidence = 0.0
            
            # Pattern 1: "NAME:" or "FULL NAME:" followed by name
            name_pattern_1 = re.search(r'(?:FULL\s+)?NAME[:\s]+([A-Z][A-Za-z]+(?:\s+[A-Z][A-Za-z]+)+)', text, re.IGNORECASE)
            if name_pattern_1:
                name = name_pattern_1.group(1).strip()
                confidence = 85.0
            
            # Pattern 2: Look for "LAST, FIRST" format
            if not name:
                name_pattern_2 = re.search(r'([A-Z]+),\s+([A-Z]+)', text)
                if name_pattern_2:
                    last, first = name_pattern_2.groups()
                    name = f"{first.title()} {last.title()}"
                    confidence = 75.0
            
            # Pattern 3: Look for multiple capitalized words (likely a name)
            if not name:
                lines = text.split('\n')
                for line in lines:
                    # Look for 2-3 capitalized words in a row
                    cap_words = re.findall(r'\b[A-Z][a-z]+\b', line)
                    if len(cap_words) >= 2 and len(cap_words) <= 3:
                        name = ' '.join(cap_words)
                        confidence = 60.0
                        break
            
            if name:
                return ExtractedData(
                    success=True,
                    confidence=confidence,
                    name=name,
                    raw_text=text,
                    message=f"Name extracted with {confidence:.0f}% confidence"
                )
            else:
                return ExtractedData(
                    success=False,
                    confidence=0.0,
                    raw_text=text,
                    message="Could not extract name from document"
                )
                
        except Exception as e:
            return ExtractedData(
                success=False,
                confidence=0.0,
                message=f"Error processing ID: {str(e)}"
            )
    
    def extract_from_paystub(self, image_bytes: bytes) -> ExtractedData:
        """
        Extract income from paystub.
        
        Args:
            image_bytes: Paystub image file bytes
            
        Returns:
            ExtractedData with income and confidence
        """
        try:
            # Extract text from image
            text = self.extract_text_from_image(image_bytes)
            
            if not text.strip():
                return ExtractedData(
                    success=False,
                    confidence=0.0,
                    raw_text="",
                    message="No text detected in image"
                )
            
            # Try to extract income using various patterns
            income = None
            confidence = 0.0
            
            # Pattern 1: Annual salary
            annual_pattern = re.search(r'(?:ANNUAL|YEARLY)\s+(?:SALARY|INCOME|GROSS)[:\s]+\$?([\d,]+\.?\d*)', text, re.IGNORECASE)
            if annual_pattern:
                income_str = annual_pattern.group(1).replace(',', '')
                income = float(income_str)
                confidence = 90.0
            
            # Pattern 2: YTD Gross (year-to-date, need to annualize)
            if not income:
                ytd_pattern = re.search(r'YTD\s+(?:GROSS|EARNINGS)[:\s]+\$?([\d,]+\.?\d*)', text, re.IGNORECASE)
                if ytd_pattern:
                    income_str = ytd_pattern.group(1).replace(',', '')
                    ytd_amount = float(income_str)
                    # Assume we're halfway through the year if YTD
                    income = ytd_amount * 2
                    confidence = 70.0
            
            # Pattern 3: Gross pay per period
            if not income:
                gross_pattern = re.search(r'GROSS\s+PAY[:\s]+\$?([\d,]+\.?\d*)', text, re.IGNORECASE)
                if gross_pattern:
                    income_str = gross_pattern.group(1).replace(',', '')
                    period_amount = float(income_str)
                    
                    # Try to determine pay period
                    if re.search(r'BI-?WEEKLY|BIWEEKLY', text, re.IGNORECASE):
                        income = period_amount * 26  # 26 bi-weekly periods
                        confidence = 80.0
                    elif re.search(r'WEEKLY', text, re.IGNORECASE):
                        income = period_amount * 52  # 52 weeks
                        confidence = 80.0
                    elif re.search(r'MONTHLY', text, re.IGNORECASE):
                        income = period_amount * 12  # 12 months
                        confidence = 80.0
                    else:
                        # Assume bi-weekly if not specified
                        income = period_amount * 26
                        confidence = 60.0
            
            # Pattern 4: Look for any large dollar amount (>10000)
            if not income:
                large_amounts = re.findall(r'\$?([\d,]+\.?\d*)', text)
                for amount_str in large_amounts:
                    amount_str = amount_str.replace(',', '')
                    try:
                        amount = float(amount_str)
                        if 10000 <= amount <= 500000:
                            income = amount
                            confidence = 40.0
                            break
                    except ValueError:
                        continue
            
            if income:
                return ExtractedData(
                    success=True,
                    confidence=confidence,
                    income=round(income, 2),
                    raw_text=text,
                    message=f"Income extracted with {confidence:.0f}% confidence"
                )
            else:
                return ExtractedData(
                    success=False,
                    confidence=0.0,
                    raw_text=text,
                    message="Could not extract income from document"
                )
                
        except Exception as e:
            return ExtractedData(
                success=False,
                confidence=0.0,
                message=f"Error processing paystub: {str(e)}"
            )
