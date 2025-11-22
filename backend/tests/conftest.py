import sys
import os
from pathlib import Path

# Add backend directory to sys.path
backend_dir = Path(__file__).parent.parent
sys.path.append(str(backend_dir))

# Set test environment variables
os.environ["DATABASE_URL"] = "sqlite:///./data/test_db.sqlite"
os.environ["API_KEY"] = "test-secret-key"
os.environ["ALLOWED_ORIGINS"] = "http://localhost:3000"
