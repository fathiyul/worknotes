import pytest
from backend.services.parser_service import ParserService

class TestParserService:
    def test_extract_title(self):
        # Default behavior
        assert ParserService.extract_title("# My Note Title") == "My Note Title"
        assert ParserService.extract_title("#   My Note Title   ") == "My Note Title"
        
        # Fallback
        assert ParserService.extract_title("Just text") == "Untitled"
        assert ParserService.extract_title("") == "Untitled"
        
        # Ignores non-h1
        assert ParserService.extract_title("## H2 Heading") == "H2 Heading" 

    def test_extract_tags(self):
        content = """
# Heading
This is a #tag and another #test.
#NotATag because newline
Check #multiple #tags.
        """
        tags = ParserService.extract_tags(content)
        assert "tag" in tags
        assert "test" in tags
        assert "multiple" in tags
        assert "tags" in tags
        
        # Should exclude "NotATag" because it's at start of line (likely heading)
        # Wait, the regex `(?<!^)(?<!\n)#(\w+)` excludes start of line.
        # But `#NotATag` is at start of line in the string?
        # If it's a heading `# Heading`, it matches `#`.
        # If it's `#NotATag`, it matches `#`.
        # So "NotATag" should NOT be extracted.
        assert "NotATag" not in tags
        assert "Heading" not in tags

    def test_extract_preview(self):
        content = """# Title
first line
second line
        """
        assert ParserService.extract_preview(content) == "first line second line"
        
        long_content = "word " * 50
        preview = ParserService.extract_preview(long_content, length=20)
        assert len(preview) <= 23 # 20 + "..."
        assert preview.endswith("...")

    def test_matches_keywords(self):
        content = "Python is great for backend."
        
        assert ParserService.matches_keywords(content, "python")
        assert ParserService.matches_keywords(content, "BACKEND")
        assert ParserService.matches_keywords(content, "python, javascript") # OR logic
        assert not ParserService.matches_keywords(content, "rust")
