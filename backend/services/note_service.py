"""Service for managing notes in the filesystem."""

import aiofiles
from pathlib import Path
from typing import List, Optional
from datetime import date

from ..utils.date_utils import (
    date_to_yymmdd,
    yymmdd_to_date,
    format_date_human,
    get_today_yymmdd,
    is_valid_yymmdd,
)
from .parser_service import ParserService


class NoteMetadata:
    """Metadata about a note."""

    def __init__(
        self,
        date_str: str,
        title: str,
        tags: List[str],
        preview: str,
        word_count: int,
    ):
        self.date = date_str
        self.formatted_date = self._format_date(date_str)
        self.title = title
        self.tags = tags
        self.preview = preview
        self.word_count = word_count

    def _format_date(self, date_str: str) -> str:
        """Format YYMMDD date as human-readable string."""
        d = yymmdd_to_date(date_str)
        return format_date_human(d) if d else date_str

    def to_dict(self):
        """Convert to dictionary for JSON serialization."""
        return {
            "date": self.date,
            "formatted_date": self.formatted_date,
            "title": self.title,
            "tags": self.tags,
            "preview": self.preview,
            "word_count": self.word_count,
        }


class Note:
    """Complete note with metadata and content."""

    def __init__(self, metadata: NoteMetadata, content: str):
        self.metadata = metadata
        self.content = content

    def to_dict(self):
        """Convert to dictionary for JSON serialization."""
        return {"metadata": self.metadata.to_dict(), "content": self.content}


class NoteService:
    """Service for managing notes in the filesystem."""

    def __init__(self, notes_directory: Path):
        """Initialize note service.

        Args:
            notes_directory: Path to directory containing note files
        """
        self.notes_dir = Path(notes_directory)
        self.notes_dir.mkdir(parents=True, exist_ok=True)
        self.parser = ParserService()

    def _get_note_path(self, date_str: str) -> Path:
        """Get file path for a note.

        Args:
            date_str: Date in YYMMDD format

        Returns:
            Path to note file
        """
        return self.notes_dir / f"{date_str}.md"

    async def _read_note_file(self, file_path: Path) -> str:
        """Read note file content.

        Args:
            file_path: Path to note file

        Returns:
            File content as string
        """
        if not file_path.exists():
            return ""

        async with aiofiles.open(file_path, "r", encoding="utf-8") as f:
            return await f.read()

    async def _write_note_file(self, file_path: Path, content: str) -> None:
        """Write content to note file.

        Args:
            file_path: Path to note file
            content: Content to write
        """
        async with aiofiles.open(file_path, "w", encoding="utf-8") as f:
            await f.write(content)

    def _extract_metadata(self, date_str: str, content: str) -> NoteMetadata:
        """Extract metadata from note content.

        Args:
            date_str: Date in YYMMDD format
            content: Note content

        Returns:
            NoteMetadata object
        """
        title = self.parser.extract_title(content)
        tags = self.parser.extract_tags(content)
        preview = self.parser.extract_preview(content)
        word_count = len(content.split())

        return NoteMetadata(
            date_str=date_str,
            title=title,
            tags=tags,
            preview=preview,
            word_count=word_count,
        )

    async def list_notes(self, keyword_filter: Optional[str] = None) -> List[NoteMetadata]:
        """List all notes with optional keyword filtering.

        Args:
            keyword_filter: Optional comma-separated keywords to filter by

        Returns:
            List of NoteMetadata objects, sorted by date (newest first)
        """
        notes = []

        # Scan for all .md files
        for file_path in self.notes_dir.glob("*.md"):
            date_str = file_path.stem

            # Validate YYMMDD format
            if not is_valid_yymmdd(date_str):
                continue

            # Read content
            content = await self._read_note_file(file_path)

            # Apply keyword filter if provided
            if keyword_filter and not self.parser.matches_keywords(
                content, keyword_filter
            ):
                continue

            # Extract metadata
            metadata = self._extract_metadata(date_str, content)
            notes.append(metadata)

        # Sort by date (newest first)
        notes.sort(key=lambda n: n.date, reverse=True)

        return notes

    async def get_note(self, date_str: str) -> Optional[Note]:
        """Get a specific note by date.

        Args:
            date_str: Date in YYMMDD format

        Returns:
            Note object or None if not found
        """
        if not is_valid_yymmdd(date_str):
            return None

        file_path = self._get_note_path(date_str)

        if not file_path.exists():
            return None

        content = await self._read_note_file(file_path)
        metadata = self._extract_metadata(date_str, content)

        return Note(metadata=metadata, content=content)

    async def create_note(self, date_str: str, content: str = "") -> Note:
        """Create a new note.

        Args:
            date_str: Date in YYMMDD format
            content: Initial content (default: empty string)

        Returns:
            Created Note object
        """
        if not is_valid_yymmdd(date_str):
            raise ValueError(f"Invalid date format: {date_str}")

        file_path = self._get_note_path(date_str)

        # Write file
        await self._write_note_file(file_path, content)

        # Return note
        metadata = self._extract_metadata(date_str, content)
        return Note(metadata=metadata, content=content)

    async def update_note(self, date_str: str, content: str) -> Note:
        """Update an existing note or create if doesn't exist.

        Args:
            date_str: Date in YYMMDD format
            content: New content

        Returns:
            Updated Note object
        """
        if not is_valid_yymmdd(date_str):
            raise ValueError(f"Invalid date format: {date_str}")

        file_path = self._get_note_path(date_str)

        # Write file
        await self._write_note_file(file_path, content)

        # Return updated note
        metadata = self._extract_metadata(date_str, content)
        return Note(metadata=metadata, content=content)

    async def get_today_note(self) -> Note:
        """Get or create today's note.

        Returns:
            Note object for today
        """
        today_str = get_today_yymmdd()
        note = await self.get_note(today_str)

        # Create if doesn't exist
        if note is None:
            note = await self.create_note(today_str, content="")

        return note

    async def delete_note(self, date_str: str) -> bool:
        """Delete a note.

        Args:
            date_str: Date in YYMMDD format

        Returns:
            True if deleted, False if not found
        """
        if not is_valid_yymmdd(date_str):
            return False

        file_path = self._get_note_path(date_str)

        if file_path.exists():
            file_path.unlink()
            return True

        return False
