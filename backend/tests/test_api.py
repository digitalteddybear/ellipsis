from fastapi.testclient import TestClient
from main import app
import pytest

client = TestClient(app, headers={"X-API-Key": "dev-secret-key"})

def test_read_main():
    response = client.get("/")
    assert response.status_code == 200
    assert response.json() == {"status": "ok", "message": "Custom LLM Dashboard Backend is running"}

def test_create_context_layer():
    response = client.post(
        "/api/context-layers/",
        json={"name": "Test Layer", "content": "Test Content", "layer_order": 1, "layer_type": "system"},
    )
    assert response.status_code == 200
    data = response.json()
    assert data["name"] == "Test Layer"
    assert "id" in data

def test_read_context_layers():
    response = client.get("/api/context-layers/")
    assert response.status_code == 200
    assert isinstance(response.json(), list)
