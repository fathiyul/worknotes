# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Worknotes is a minimalistic daily worknotes web application with a React frontend and Python FastAPI backend. Notes are stored as markdown files in the `notes/` directory with YYMMDD.md naming (e.g., `260105.md` for Jan 5, 2026).

## Package Management

**IMPORTANT**: This project uses `uv` for Python package management. Always use:
- `uv venv` - Create virtual environment
- `uv add <package>` - Add dependencies
- `uv run python <script>` - Run Python scripts

Never use `pip` directly unless explicitly requested.

## Development Commands

### Starting the Application

**Quick start (both services):**
```bash
./start.sh
```

**Backend only:**
```bash
source .venv/bin/activate
python -m uvicorn backend.app:app --reload
# Runs on http://localhost:8000
# API docs at http://localhost:8000/docs
```

**Frontend only:**
```bash
cd frontend
npm run dev
# Runs on http://localhost:5173
```

### Building

**Frontend build:**
```bash
cd frontend
npm run build
```

**Frontend preview:**
```bash
cd frontend
npm run preview
```

### Testing the API

```bash
# Health check
curl http://localhost:8000/health

# Get today's note
curl http://localhost:8000/api/notes/today

# List all notes
curl http://localhost:8000/api/notes/

# Filter by keywords
curl "http://localhost:8000/api/notes/?keywords=work,meeting"
```

## Architecture

### Backend Architecture

The backend follows a layered service architecture:

1. **API Layer** (`backend/api/`)
   - FastAPI routers defining HTTP endpoints
   - Request/response Pydantic models
   - Global `notes_service` initialized via `init_notes_service()`

2. **Service Layer** (`backend/services/`)
   - `NoteService`: Core CRUD operations, file I/O, metadata extraction
   - `ParserService`: Markdown parsing for titles, tags, previews
   - Services are stateless except `NoteService` which holds `notes_dir` path

3. **Utilities** (`backend/utils/`)
   - `date_utils.py`: YYMMDD ↔ date conversions, formatting

**Key Patterns:**
- All file I/O uses `aiofiles` for async operations
- Note metadata is extracted on-demand during read operations (not cached)
- Tags are extracted using regex pattern `(?<!^)(?<!\n)#(\w+)` to avoid markdown headings
- Title extraction looks for first line starting with `#`

### Frontend Architecture

React app with component-based architecture:

1. **State Management**
   - Custom hook `useNotes()` manages all note-related state and API calls
   - `useDebounce()` hook prevents excessive API calls during typing/search
   - No global state library - using React hooks and local state

2. **Data Flow**
   - `App.jsx` orchestrates state and passes down to components
   - Auto-save: Editor content → debounce (1s) → `saveNote()` → API → refresh metadata
   - Search: Keywords → debounce (300ms) → `loadNotes(keywords)` → API

3. **Component Hierarchy**
   ```
   App
   ├── SearchBar
   ├── NoteList
   │   └── NoteListItem (multiple)
   │       └── TagBadge (multiple)
   ├── NoteEditor
   └── NotePreview
   ```

**Key Patterns:**
- Editor maintains local state that syncs to `currentNote` when note changes
- Preview uses `react-markdown` with `remark-math` + `rehype-katex` plugins
- Three-panel layout uses CSS Grid (280px | 1fr | 1fr)

### Note File Format

Notes are plain markdown files with special patterns:

- **Filename**: `YYMMDD.md` (e.g., `260105.md`)
- **Title extraction**: First `# Heading` in file
- **Tag extraction**: `#hashtag` patterns (not at line start, to avoid headings)
- **LaTeX math**: `$inline$` and `$$block$$` syntax

**Example:**
```markdown
# Meeting Notes

Discussed project timeline and #deliverables.

The equation $E = mc^2$ shows energy-mass equivalence.

$$
e^{ix} = \cos(x) + i\sin(x)
$$

Tags: #work #physics
```

### API Initialization Flow

1. `backend/app.py` defines FastAPI app
2. Calls `init_notes_service(NOTES_DIR)` to initialize global service
3. Includes `notes_router` which uses the global `notes_service`
4. Notes directory auto-created if doesn't exist

**Important**: The `notes_service` is a module-level global in `backend/api/notes.py`. When adding new endpoints, use this global rather than creating new instances.

### Frontend-Backend Integration

- Vite proxy configured: `/api` → `http://localhost:8000`
- API client in `frontend/src/services/api.js` uses relative URLs
- CORS configured in backend for `localhost:5173` and `localhost:3000`

### Date Format Rationale

YYMMDD format (2-digit year) chosen for:
- Compact filenames
- Chronological sorting (files sort correctly alphabetically)
- User request specification

Note: Year 2100 issue exists but accepted trade-off for compactness.

## Common Modification Patterns

### Adding a New API Endpoint

1. Add route function in `backend/api/notes.py`
2. Use existing `notes_service` global
3. Define Pydantic request/response models at top of file
4. Add corresponding function in `frontend/src/services/api.js`

### Adding New Metadata Fields

1. Update `NoteMetadata` class in `backend/services/note_service.py`
2. Update `_extract_metadata()` method to populate new field
3. Update `to_dict()` method to include in JSON response
4. Add field to `NoteMetadataResponse` Pydantic model in API
5. Frontend will automatically receive new field in API responses

### Modifying Markdown Parsing

- Edit `ParserService` in `backend/services/parser_service.py`
- All parsing is stateless static methods
- Used by `NoteService._extract_metadata()`

### Changing Auto-save Timing

Modify debounce delay in `frontend/src/components/NoteEditor.jsx`:
```javascript
const debouncedContent = useDebounce(localContent, 1000) // milliseconds
```

## File Locations

- **Notes storage**: `notes/` directory (git-ignored by default, can be versioned)
- **Virtual environment**: `.venv/` (created by `uv venv`)
- **Frontend build output**: `frontend/dist/`
- **Python dependencies**: `pyproject.toml` (managed by uv)
- **Frontend dependencies**: `frontend/package.json`
