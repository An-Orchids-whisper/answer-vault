import os
import tempfile

import pytest
from fastapi.testclient import TestClient


@pytest.fixture()
def client(monkeypatch):
    fd, path = tempfile.mkstemp(suffix=".db")
    os.close(fd)
    monkeypatch.setenv("DB_PATH", path)
    from app.main import app

    with TestClient(app) as c:
        yield c
    os.unlink(path)


def test_add_and_list(client):
    res = client.post("/api/answers", json={"question": "Why this company?", "answer": "Because of the product."})
    assert res.status_code == 201
    listed = client.get("/api/answers").json()
    assert listed["count"] == 1
    assert listed["answers"][0]["question"] == "Why this company?"


def test_suggest_finds_the_reworded_question(client):
    client.post("/api/answers", json={"question": "Why do you want to join our company?", "answer": "The product."})
    client.post("/api/answers", json={"question": "What are your strengths?", "answer": "I finish things."})
    res = client.post("/api/suggest", json={"question": "Why this company?"})
    matches = res.json()["matches"]
    assert matches and matches[0]["question"].startswith("Why do you want to join")
    assert matches[0]["score"] > 0.5


def test_suggest_with_an_empty_vault(client):
    assert client.post("/api/suggest", json={"question": "Anything at all?"}).json()["count"] == 0


def test_import_pasted_pairs(client):
    text = "Q1. Expected salary?\nA: Open to the offered stipend.\n\nQ2. Notice period?\nA: Two weeks."
    res = client.post("/api/import", json={"text": text})
    assert res.status_code == 201
    assert res.json()["count"] == 2
    assert client.get("/api/answers").json()["count"] == 2


def test_import_rejects_text_without_pairs(client):
    assert client.post("/api/import", json={"text": "just a paragraph with no pairs"}).status_code == 422


def test_edit_and_delete(client):
    created = client.post("/api/answers", json={"question": "Where do you live?", "answer": "Gwalior."}).json()
    edited = client.put(f"/api/answers/{created['id']}", json={"question": "Where do you live?", "answer": "Gwalior, MP."})
    assert edited.json()["answer"] == "Gwalior, MP."
    assert client.delete(f"/api/answers/{created['id']}").status_code == 204
    assert client.delete(f"/api/answers/{created['id']}").status_code == 404


def test_export_returns_everything(client):
    client.post("/api/answers", json={"question": "A question?", "answer": "An answer."})
    assert client.get("/api/export").json()["exported"] == 1
