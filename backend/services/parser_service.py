"""Service for parsing markdown content to extract metadata."""

import re
from typing import List


class ParserService:
    """Handles parsing markdown content for metadata extraction."""

    @staticmethod
    def extract_title(content: str) -> str:
        """Extract title from first markdown heading.

        Args:
            content: Markdown content

        Returns:
            Title string, or "Untitled" if no heading found
        """
        if not content:
            return "Untitled"

        # Find first line starting with #
        for line in content.split("\n"):
            line = line.strip()
            if line.startswith("#"):
                # Remove all # characters and whitespace
                title = line.lstrip("#").strip()
                return title if title else "Untitled"

        return "Untitled"

    @staticmethod
    def extract_tags(content: str) -> List[str]:
        """Extract hashtags from markdown content.

        Args:
            content: Markdown content

        Returns:
            List of unique tags (without # prefix), sorted alphabetically
        """
        if not content:
            return []

        # Find all hashtags using regex
        # Pattern: # followed by word characters, preceded by start of line or whitespace
        # This handles start of line tags, and avoids matching URL fragments (which have no space before #)
        pattern = r'(?:^|\s)#(\w+)'
        tags = re.findall(pattern, content, re.MULTILINE)

        # Return unique, sorted list
        return sorted(set(tags))

    @staticmethod
    def extract_preview(content: str, length: int = 100) -> str:
        """Extract preview text from content.

        Args:
            content: Markdown content
            length: Maximum preview length

        Returns:
            Preview string, truncated with ellipsis if needed
        """
        if not content:
            return ""

        # Remove markdown headings from preview
        lines = []
        for line in content.split("\n"):
            stripped = line.strip()
            # Skip empty lines and headings
            if stripped and not stripped.startswith("#"):
                lines.append(stripped)

        preview_text = " ".join(lines)

        # Truncate if needed
        if len(preview_text) > length:
            return preview_text[:length].rsplit(" ", 1)[0] + "..."

        return preview_text

    @staticmethod
    def matches_keywords(content: str, keywords: str) -> bool:
        """Check if content matches any of the given keywords.

        Args:
            content: Content to search in
            keywords: Comma-separated keywords

        Returns:
            True if any keyword found (case-insensitive), False otherwise
        """
        if not keywords or not content:
            return True

        # Split by comma and strip whitespace
        keyword_list = [k.strip().lower() for k in keywords.split(",") if k.strip()]

        if not keyword_list:
            return True

        # Search case-insensitively
        content_lower = content.lower()
        return any(keyword in content_lower for keyword in keyword_list)
