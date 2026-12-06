"""Vercel serverless entrypoint for the SolarView FastAPI backend."""
from pathlib import Path
import sys

BACKEND_DIR = Path(__file__).resolve().parent.parent / "Backend"
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

# Vercel loads this module as `api.index`, which binds `sys.modules["api"]`
# to the root `api/` folder. Prepend `Backend/api` to its package path so
# `from api.routes.area import ...` in Backend/main.py resolves cleanly.
if "api" in sys.modules and hasattr(sys.modules["api"], "__path__"):
    backend_api = str(BACKEND_DIR / "api")
    current_paths = list(sys.modules["api"].__path__)
    if backend_api not in current_paths:
        sys.modules["api"].__path__ = [backend_api, *current_paths]

from main import app  # noqa: E402, F401
