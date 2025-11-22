from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.security import APIKeyHeader
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import os
from dotenv import load_dotenv

load_dotenv()

import api
import models
from database import SessionLocal

app = FastAPI(title="Custom LLM Dashboard API")

# Startup event to seed data
@app.on_event("startup")
def startup_event():
    db = SessionLocal()
    try:
        # Check if default agent exists
        agent = db.query(models.Agent).filter(models.Agent.id == 1).first()
        if not agent:
            default_agent = models.Agent(
                name="AGENT-01",
                description="Default AI assistant agent",
                model_config_json={
                    "model": "gpt-4",
                    "temperature": 0.7,
                    "system_prompt": "You are a helpful AI assistant."
                }
            )
            db.add(default_agent)
            db.commit()
            print("Seeded default agent: AGENT-01")
    except Exception as e:
        print(f"Error seeding data: {e}")
    finally:
        db.close()

# Global exception handler
@app.exception_handler(ValueError)
async def value_error_exception_handler(request, exc):
    return JSONResponse(
        status_code=400,
        content={"message": str(exc)},
    )


API_KEY_NAME = "X-API-Key"
api_key_header = APIKeyHeader(name=API_KEY_NAME, auto_error=False)

async def get_api_key(api_key_header: str = Depends(api_key_header)):
    expected_api_key = os.getenv("API_KEY", "dev-secret-key")
    if api_key_header == expected_api_key:
        return api_key_header
    raise HTTPException(
        status_code=status.HTTP_403_FORBIDDEN,
        detail="Could not validate credentials",
    )

origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:3000,http://localhost:3001").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api.router, prefix="/api", dependencies=[Depends(get_api_key)])

@app.get("/")
def read_root():
    return {"status": "ok", "message": "Custom LLM Dashboard Backend is running"}
