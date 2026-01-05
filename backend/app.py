"""Main FastAPI application for Worknotes."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pathlib import Path

from .api.notes import router as notes_router, init_notes_service

# Get notes directory path
NOTES_DIR = Path(__file__).parent.parent / "notes"

# Create FastAPI app
app = FastAPI(
    title="Worknotes API",
    description="API for minimalistic daily worknotes with LaTeX support",
    version="0.1.0",
)

# Configure CORS for frontend development
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",  # Vite default port
        "http://localhost:5174",  # Vite alternative port
        "http://localhost:3000",  # Alternative React port
        "http://127.0.0.1:5173",
        "http://127.0.0.1:5174",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize notes service
init_notes_service(NOTES_DIR)

# Include routers
app.include_router(notes_router)


@app.get("/")
async def root():
    """Root endpoint."""
    return {
        "message": "Worknotes API",
        "version": "0.1.0",
        "docs": "/docs",
    }


@app.get("/health")
async def health():
    """Health check endpoint."""
    return {"status": "healthy"}


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=8000, reload=True)
