"""
match.py — find the past answer that belongs to a new question.

Application forms ask the same twenty questions in slightly different words:
"why do you want to join us", "why this company", "what attracts you to this
role". A plain string match finds none of them, so questions are compared on
their content words after the form vocabulary is folded together, with a bonus
for words that appear next to each other.
"""
from __future__ import annotations

import re

STOPWORDS = set(
    """a an and are as at be been being but by can could did do does for from had has have
    how i if in into is it its may me might must my of on or our should so some such than
    that the their them then there these they this those to was we were what where
    which who will with would you your yours please tell describe give share about
    us any more most much very just also""".split()
)

# Words that mean the same thing in a form question.
SYNONYMS = {
    "company": "organisation", "organisations": "organisation", "organization": "organisation",
    "firm": "organisation", "employer": "organisation", "startup": "organisation",
    "role": "job", "position": "job", "post": "job", "opening": "job",
    "join": "work", "joining": "work", "work": "work", "apply": "work", "applying": "work",
    "application": "work", "here": "organisation", "us": "organisation",
    "start": "availability", "soon": "availability", "when": "availability", "date": "availability",
    "why": "reason", "reason": "reason", "motivation": "reason", "motivate": "reason",
    "motivates": "reason", "motivated": "reason", "when": "availability",
    "strength": "strength", "strengths": "strength", "good": "strength",
    "weakness": "weakness", "weaknesses": "weakness", "improve": "weakness",
    "experience": "experience", "experienced": "experience", "background": "experience",
    "project": "project", "projects": "project",
    "salary": "pay", "stipend": "pay", "compensation": "pay", "ctc": "pay",
    "available": "availability", "availability": "availability", "notice": "availability",
    "relocate": "location", "relocation": "location", "location": "location", "city": "location",
    "graduation": "graduation", "graduate": "graduation", "passing": "graduation",
    "internship": "internship", "intern": "internship",
    "skills": "skill", "skill": "skill", "technology": "skill", "technologies": "skill",
    "team": "team", "teammate": "team", "collaborate": "team",
    "challenge": "challenge", "difficult": "challenge", "hard": "challenge",
    "learn": "learning", "learning": "learning", "growth": "learning",
}


def normalise(text: str) -> str:
    return re.sub(r"[^a-z0-9\s]", " ", (text or "").lower())


def terms(text: str) -> list[str]:
    words = [w for w in normalise(text).split() if w not in STOPWORDS and len(w) > 1]
    return [SYNONYMS.get(w, w) for w in words]


def score(question: str, stored_question: str) -> float:
    """0..1 similarity. Content-word overlap plus a bonus for adjacent pairs."""
    a, b = terms(question), terms(stored_question)
    if not a or not b:
        return 0.0
    set_a, set_b = set(a), set(b)
    # Containment, not Jaccard: a short new question ("why this company") is
    # usually a subset of a longer stored one ("why do you want to join our
    # company"), and Jaccard would punish it for the words it does not have.
    overlap = len(set_a & set_b) / max(1, min(len(set_a), len(set_b)))
    bigrams_a = set(zip(a, a[1:]))
    bigrams_b = set(zip(b, b[1:]))
    bigram = len(bigrams_a & bigrams_b) / max(1, len(bigrams_a | bigrams_b))
    return round(min(1.0, 0.75 * overlap + 0.25 * bigram), 4)


def suggest(question: str, answers: list[dict], limit: int = 3, floor: float = 0.12) -> list[dict]:
    """Best past answers for a new question, strongest first."""
    scored = []
    for item in answers:
        value = score(question, item.get("question", ""))
        if value >= floor:
            scored.append({**item, "score": value})
    scored.sort(key=lambda x: (-x["score"], -len(x.get("answer", ""))))
    return scored[:limit]


QA_START = re.compile(r"^\s*(?:q\s*\d*\s*[).:-]|question\s*\d*\s*[).:-]|\d+\s*[).])\s*", re.I)
A_START = re.compile(r"^\s*(?:a\s*[).:-]|answer\s*[).:-])\s*", re.I)


def parse_qa(text: str) -> list[dict]:
    """Read pasted question/answer pairs: "Q: ..." then "A: ...", or numbered blocks."""
    items: list[dict] = []
    question = None
    buffer: list[str] = []

    def flush():
        nonlocal question, buffer
        if question and buffer:
            answer = " ".join(line.strip() for line in buffer).strip()
            if answer:
                items.append({"question": question.strip(), "answer": answer})
        question, buffer = None, []

    for line in (text or "").splitlines():
        if QA_START.match(line):
            flush()
            question = QA_START.sub("", line).strip()
        elif A_START.match(line):
            buffer = [A_START.sub("", line)]
        elif question is not None:
            buffer.append(line)
    flush()
    return items
