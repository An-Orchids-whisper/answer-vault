---
title: Answer Vault
emoji: 🗂️
colorFrom: gray
colorTo: green
sdk: static
pinned: false
---

Every internship form asks the same twenty questions in slightly different
words. This keeps the answers you have already written and hands back the ones
that fit the question in front of you, with the score and the original question,
so you edit instead of starting from a blank box.

Matching runs in the browser: the form vocabulary is folded together
(why / motivate / reason, company / firm / organisation, salary / stipend / ctc,
join / start / when) and scored by containment, because a short new question is
usually a subset of a longer stored one. Strengths and weaknesses deliberately
stay apart, since an empty suggestion beats a confident wrong one.

Paste a whole filled form under Import to load it in one go. Everything stays in
your browser.

Source and tests: the FastAPI service and the React app live in the same
repository.
