"""Date utilities for YYMMDD format conversion."""

from datetime import datetime, date
from typing import Optional


def date_to_yymmdd(d: date) -> str:
    """Convert a date object to YYMMDD format string.

    Args:
        d: Date object to convert

    Returns:
        String in YYMMDD format (e.g., "260105" for Jan 5, 2026)
    """
    return d.strftime("%y%m%d")


def yymmdd_to_date(yymmdd: str) -> Optional[date]:
    """Convert YYMMDD format string to date object.

    Args:
        yymmdd: String in YYMMDD format (e.g., "260105")

    Returns:
        Date object or None if invalid format
    """
    try:
        return datetime.strptime(yymmdd, "%y%m%d").date()
    except ValueError:
        return None


def format_date_human(d: date) -> str:
    """Format date as human-readable string.

    Args:
        d: Date object to format

    Returns:
        String like "Jan 5" or "Jan 5, 2026" (includes year if not current year)
    """
    today = date.today()
    if d.year == today.year:
        return d.strftime("%a, %b %-d")
    return d.strftime("%a, %b %-d, %Y")


def get_today_yymmdd() -> str:
    """Get today's date in YYMMDD format.

    Returns:
        Today's date as YYMMDD string
    """
    return date_to_yymmdd(date.today())


def is_valid_yymmdd(yymmdd: str) -> bool:
    """Check if a string is valid YYMMDD format.

    Args:
        yymmdd: String to validate

    Returns:
        True if valid YYMMDD format, False otherwise
    """
    return yymmdd_to_date(yymmdd) is not None
