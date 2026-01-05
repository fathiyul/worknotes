"""API endpoints for notes."""

from fastapi import APIRouter, HTTPException, Query
from typing import List, Optional
from pydantic import BaseModel
from pathlib import Path

from ..services.note_service import NoteService

# Initialize router
router = APIRouter(prefix="/api/notes", tags=["notes"])

# Initialize note service (will be set in main app)
notes_service: Optional[NoteService] = None


def init_notes_service(notes_dir: Path):
    """Initialize the notes service.

    Args:
        notes_dir: Path to notes directory
    """
    global notes_service
    notes_service = NoteService(notes_dir)


# Request/Response models
class NoteMetadataResponse(BaseModel):
    """Response model for note metadata."""

    date: str
    formatted_date: str
    title: str
    tags: List[str]
    preview: str
    word_count: int


class NoteResponse(BaseModel):
    """Response model for complete note."""

    metadata: NoteMetadataResponse
    content: str


class NoteUpdateRequest(BaseModel):
    """Request model for updating note content."""

    content: str


class NoteCreateRequest(BaseModel):
    """Request model for creating a new note."""

    date: str
    content: str = ""


# API Endpoints
@router.get("/", response_model=List[NoteMetadataResponse])
async def list_notes(keywords: Optional[str] = Query(None)):
    """List all notes with optional keyword filtering.

    Args:
        keywords: Optional comma-separated keywords to filter by

    Returns:
        List of note metadata
    """
    if notes_service is None:
        raise HTTPException(status_code=500, detail="Notes service not initialized")

    notes = await notes_service.list_notes(keyword_filter=keywords)
    return [NoteMetadataResponse(**note.to_dict()) for note in notes]


@router.get("/today", response_model=NoteResponse)
async def get_today_note():
    """Get or create today's note.

    Returns:
        Today's note (created if doesn't exist)
    """
    if notes_service is None:
        raise HTTPException(status_code=500, detail="Notes service not initialized")

    note = await notes_service.get_today_note()
    return NoteResponse(**note.to_dict())


@router.get("/{date}", response_model=NoteResponse)
async def get_note(date: str):
    """Get a specific note by date.

    Args:
        date: Date in YYMMDD format

    Returns:
        Note content and metadata

    Raises:
        HTTPException: 404 if note not found
    """
    if notes_service is None:
        raise HTTPException(status_code=500, detail="Notes service not initialized")

    note = await notes_service.get_note(date)

    if note is None:
        raise HTTPException(status_code=404, detail=f"Note not found for date: {date}")

    return NoteResponse(**note.to_dict())


@router.put("/{date}", response_model=NoteResponse)
async def update_note(date: str, request: NoteUpdateRequest):
    """Update a note's content.

    Args:
        date: Date in YYMMDD format
        request: Update request with new content

    Returns:
        Updated note

    Raises:
        HTTPException: 400 if invalid date format
    """
    if notes_service is None:
        raise HTTPException(status_code=500, detail="Notes service not initialized")

    try:
        note = await notes_service.update_note(date, request.content)
        return NoteResponse(**note.to_dict())
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/", response_model=NoteResponse)
async def create_note(request: NoteCreateRequest):
    """Create a new note.

    Args:
        request: Create request with date and optional content

    Returns:
        Created note

    Raises:
        HTTPException: 400 if invalid date format
    """
    if notes_service is None:
        raise HTTPException(status_code=500, detail="Notes service not initialized")

    try:
        note = await notes_service.create_note(request.date, request.content)
        return NoteResponse(**note.to_dict())
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.delete("/{date}")
async def delete_note(date: str):
    """Delete a note.

    Args:
        date: Date in YYMMDD format

    Returns:
        Success message

    Raises:
        HTTPException: 404 if note not found
    """
    if notes_service is None:
        raise HTTPException(status_code=500, detail="Notes service not initialized")

    deleted = await notes_service.delete_note(date)

    if not deleted:
        raise HTTPException(status_code=404, detail=f"Note not found for date: {date}")

    return {"message": "Note deleted successfully"}
