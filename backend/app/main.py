"""
main.py — the HTTP surface for the answer vault.

suggest is the point of the thing: give it a question, get the past answers
that fit it, strongest first, with the score so the caller can see why.
"""
from __future__ import annotations

import os

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from . import store
from .match import parse_qa, suggest

app = FastAPI(title="Application Answer Vault", version="0.1.0")
app.add_middleware(
    CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"]
)


class Answer(BaseModel):
    question: str = Field(min_length=3, max_length=500)
    answer: str = Field(min_length=1, max_length=4000)
    tags: str = Field(default="", max_length=200)


class SuggestRequest(BaseModel):
    question: str = Field(min_length=3, max_length=500)
    limit: int = Field(default=3, ge=1, le=10)


class ImportRequest(BaseModel):
    text: str = Field(min_length=3, max_length=200_000)


@app.get("/api/health")
def health() -> dict:
    return {"status": "ok", "answers": len(store.all_answers())}


@app.get("/api/answers")
def list_answers() -> dict:
    items = store.all_answers()
    return {"count": len(items), "answers": items}


@app.post("/api/answers", status_code=201)
def add_answer(body: Answer) -> dict:
    return store.add(body.question, body.answer, body.tags)


@app.put("/api/answers/{answer_id}")
def edit_answer(answer_id: int, body: Answer) -> dict:
    row = store.update(answer_id, body.question, body.answer)
    if not row:
        raise HTTPException(status_code=404, detail="No such answer")
    return row


@app.delete("/api/answers/{answer_id}", status_code=204)
def remove_answer(answer_id: int):
    if not store.delete(answer_id):
        raise HTTPException(status_code=404, detail="No such answer")
    return None


@app.post("/api/suggest")
def suggest_for(body: SuggestRequest) -> dict:
    matches = suggest(body.question, store.all_answers(), limit=body.limit)
    return {"count": len(matches), "matches": matches}


@app.post("/api/import", status_code=201)
def import_pairs(body: ImportRequest) -> dict:
    pairs = parse_qa(body.text)
    if not pairs:
        raise HTTPException(status_code=422, detail="No question and answer pairs found.")
    saved = [store.add(p["question"], p["answer"]) for p in pairs]
    return {"count": len(saved), "answers": saved}


@app.get("/api/export")
def export_all() -> dict:
    return {"exported": len(store.all_answers()), "answers": store.all_answers()}


DIST = os.environ.get("FRONTEND_DIST") or os.path.join(
    os.path.dirname(__file__), "..", "..", "frontend", "dist"
)
if os.path.isdir(DIST):
    app.mount("/", StaticFiles(directory=DIST, html=True), name="static")
