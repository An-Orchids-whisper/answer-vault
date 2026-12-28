from app.match import parse_qa, score, suggest

VAULT = [
    {"question": "Why do you want to join our company?", "answer": "Because the product is used by real businesses and I want to work on that."},
    {"question": "What are your strengths?", "answer": "I finish what I start and I read code before changing it."},
    {"question": "What is your expected salary?", "answer": "I am open to the stipend the role offers."},
    {"question": "When can you join?", "answer": "Immediately, full time."},
]


def test_reworded_company_question_matches():
    best = suggest("Why this company?", VAULT)[0]
    assert best["question"].startswith("Why do you want to join")


def test_motivation_question_matches_company_question():
    best = suggest("What motivates you to apply here?", VAULT)[0]
    assert "join our company" in best["question"]


def test_pay_question_matches_stipend_question():
    best = suggest("Expected CTC?", VAULT)[0]
    assert "salary" in best["question"]


def test_availability_question_matches_joining_question():
    best = suggest("How soon can you start?", VAULT)[0]
    assert "When can you join" in best["question"]


def test_unrelated_question_returns_nothing():
    assert suggest("Describe a time you handled a production outage.", VAULT) == []


def test_strengths_and_weaknesses_stay_apart():
    # A weakness answer is not a strength answer; an empty suggestion is correct.
    assert suggest("What are your weaknesses?", VAULT) == []
    assert suggest("What are your strengths?", VAULT)[0]["question"].startswith("What are your strengths")


def test_score_is_symmetric_and_bounded():
    a, b = "Why this company?", "Why do you want to join our company?"
    assert score(a, b) == score(b, a)
    assert 0 <= score(a, b) <= 1
    assert score("", "anything") == 0


def test_parse_pasted_pairs():
    text = """Q1. Why do you want this role?
A: Because I have built similar things before.

Q2. What are your strengths?
A: I finish what I start.
And I test my work."""
    items = parse_qa(text)
    assert len(items) == 2
    assert items[0]["question"] == "Why do you want this role?"
    assert items[1]["answer"].endswith("I test my work.")


def test_parse_numbered_blocks_without_q_marker():
    text = """1) Expected salary?
A) Open to the offered stipend.

2) Notice period?
A) Two weeks."""
    items = parse_qa(text)
    assert [i["question"] for i in items] == ["Expected salary?", "Notice period?"]


def test_parse_ignores_a_question_with_no_answer():
    assert parse_qa("Q: Something with no answer after it") == []
