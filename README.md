# Worknotes

A minimalistic daily worknotes web application with support for keyword filtering and LaTeX math rendering.

![Worknotes Preview](assets/ss-worknotes.png)

## Features

- **Three-panel layout**: Note list, markdown editor, and live preview
- **Auto-save**: Notes are automatically saved as you type
- **Keyword filtering**: Filter notes by comma-separated keywords or hashtags
- **LaTeX rendering**: Full support for inline and block math equations using KaTeX
- **Date-based notes**: Each note is stored as a YYMMDD.md file (e.g., 260105.md)
- **Clean UI**: Minimalistic design inspired by modern note-taking apps

## Tech Stack

### Backend
- Python 3.10+
- FastAPI (async web framework)
- Uvicorn (ASGI server)
- Pydantic (data validation)
- Aiofiles (async file operations)

### Frontend
- React 18
- Vite (build tool)
- react-markdown (markdown rendering)
- KaTeX (LaTeX math rendering)
- Axios (HTTP client)

## Installation

### Prerequisites
- Python 3.10 or higher
- Node.js 18 or higher
- npm or yarn

### Backend Setup

1. Install Python dependencies:
```bash
pip install -e .
```

Or with uv:
```bash
uv pip install -e .
```

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install Node dependencies:
```bash
npm install
```

## Running the Application

### Start the Backend

From the project root:
```bash
python -m uvicorn backend.app:app --reload
```

Or:
```bash
cd backend
python app.py
```

The API will be available at `http://localhost:8000`
API documentation: `http://localhost:8000/docs`

### Start the Frontend

In a new terminal, from the project root:
```bash
cd frontend
npm run dev
```

The app will be available at `http://localhost:5173`

## Usage

### Creating Notes

- The app automatically loads today's note when you open it
- If today's note doesn't exist, it will be created automatically
- Click on any date in the list to view/edit that note

### Writing Notes

- Use markdown syntax in the editor (left panel)
- The preview (right panel) updates in real-time
- Notes are auto-saved 1 second after you stop typing

### LaTeX Math

Use LaTeX for mathematical notation:

**Inline math:**
```
The equation $E = mc^2$ is famous.
```

**Block equations:**
```
$$
e^{ix} = \cos(x) + i\sin(x)
$$
```

### Tags and Filtering

- Add hashtags anywhere in your notes: `#work #meeting #ideas`
- Use the search bar to filter notes by keywords or tags
- Separate multiple keywords with commas: `#work, meeting, project`

## File Structure

```
worknotes/
├── backend/
│   ├── api/           # API endpoints
│   ├── services/      # Business logic
│   ├── utils/         # Helper functions
│   └── app.py         # Main application
├── frontend/
│   └── src/
│       ├── components/  # React components
│       ├── hooks/       # Custom React hooks
│       ├── services/    # API client
│       └── styles/      # CSS styles
├── notes/             # Markdown notes storage (YYMMDD.md)
├── pyproject.toml     # Python dependencies
└── README.md
```

## Notes Storage

All notes are stored as markdown files in the `notes/` directory with the format:
- `YYMMDD.md` (e.g., `260105.md` for January 5, 2026)

This makes notes:
- Easy to backup
- Version control friendly (use git!)
- Portable across systems
- Readable in any text editor

## API Endpoints

- `GET /api/notes/` - List all notes (with optional keyword filter)
- `GET /api/notes/today` - Get or create today's note
- `GET /api/notes/{date}` - Get specific note by YYMMDD
- `PUT /api/notes/{date}` - Update note content
- `POST /api/notes/` - Create new note
- `DELETE /api/notes/{date}` - Delete note

## Development

### Backend Development
```bash
# Install dev dependencies
pip install -e ".[dev]"

# Run with auto-reload
uvicorn backend.app:app --reload
```

### Frontend Development
```bash
cd frontend
npm run dev
```

## License

MIT
