# Application Answer Vault

<p align="center"><a href="https://an-orchids-whisper.github.io/answer-vault/"><img src="docs/screenshot.png" alt="Answer Vault: a new question matched to the answer already written, with a score" width="900"></a></p>

[![tests](https://github.com/An-Orchids-whisper/answer-vault/actions/workflows/tests.yml/badge.svg)](https://github.com/An-Orchids-whisper/answer-vault/actions/workflows/tests.yml)

Every internship form asks the same twenty questions in slightly different
words. This keeps the answers you have already written and hands back the ones
that fit the question in front of you.

Deployed as a static page on GitHub Pages: the vault lives in the browser and the same matching
rules run client-side (frontend/src/lib/match.js). The FastAPI service in
backend/ exists for scripted use and self-hosting.

## What it does

- Save a question and your answer once.
- Paste a new question ("Why this company?") and get the closest past answers,
  strongest first, with the score and the question they came from, so you can
  edit instead of starting from a blank box.
- Import a whole form at once: paste `Q: ...` / `A: ...` blocks and it splits
  them into pairs.
- Export everything as JSON.

## How the matching works

No model, no key. A question is reduced to its content words after folding the
form vocabulary together (`why`/`motivate`/`reason`, `company`/`firm`/
`organisation`, `salary`/`stipend`/`ctc`, `join`/`start`/`when`), then compared
with containment rather than Jaccard, because a short new question is usually a
subset of a longer stored one. A bonus for adjacent word pairs breaks ties.
Strengths and weaknesses stay apart on purpose: an empty suggestion is better
than a wrong one.

## Run it

```bash
cd backend
python3 -m venv .venv && .venv/bin/pip install -r requirements-dev.txt
.venv/bin/python -m uvicorn app.main:app --reload --port 8001
```

```bash
curl -s localhost:8001/api/suggest -H 'content-type: application/json' \
  -d '{"question":"Why this company?"}'
```

## Tests

```bash
cd backend && .venv/bin/python -m pytest -q
```

17 tests: reworded questions, strengths vs weaknesses, empty vault, the parser
for pasted pairs, the 404s and 422s, and export.

## API

| method | path | what |
|---|---|---|
| GET | `/api/answers` | everything in the vault |
| POST | `/api/answers` | save one |
| PUT | `/api/answers/{id}` | edit one |
| DELETE | `/api/answers/{id}` | remove one |
| POST | `/api/suggest` | best matches for a question |
| POST | `/api/import` | split pasted Q/A blocks and save them |
| GET | `/api/export` | JSON dump |

## Known gaps

- Matching is lexical. "Tell me about a time you failed" and "describe a
  mistake you made" will not find each other yet.
- No LLM rewriting of an answer for a specific job description; that needs a
  key and is deliberately out of the default path.
