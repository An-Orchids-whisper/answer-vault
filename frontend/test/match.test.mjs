import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parseQa, score, suggest } from '../src/lib/match.js'

const VAULT = [
  { question: 'Why do you want to join our company?', answer: 'The product is used by real businesses.' },
  { question: 'What are your strengths?', answer: 'I finish what I start.' },
  { question: 'What is your expected salary?', answer: 'Open to the stipend offered.' },
  { question: 'When can you join?', answer: 'Immediately.' },
]

test('a reworded company question finds the stored one', () => {
  assert.ok(suggest('Why this company?', VAULT)[0].question.startsWith('Why do you want to join'))
})

test('pay vocabulary matches', () => {
  assert.match(suggest('Expected CTC?', VAULT)[0].question, /salary/)
})

test('availability vocabulary matches', () => {
  assert.match(suggest('How soon can you start?', VAULT)[0].question, /When can you join/)
})

test('strengths and weaknesses stay apart', () => {
  assert.deepEqual(suggest('What are your weaknesses?', VAULT), [])
})

test('an unrelated question returns nothing', () => {
  assert.deepEqual(suggest('Describe a production outage you handled.', VAULT), [])
})

test('score is symmetric and bounded', () => {
  const a = 'Why this company?'
  const b = 'Why do you want to join our company?'
  assert.equal(score(a, b), score(b, a))
  assert.ok(score(a, b) > 0 && score(a, b) <= 1)
  assert.equal(score('', 'x'), 0)
})

test('pasted pairs are split', () => {
  const items = parseQa('Q1. Expected salary?\nA: Open to the stipend.\n\nQ2. Notice period?\nA: Two weeks.')
  assert.equal(items.length, 2)
  assert.equal(items[1].answer, 'Two weeks.')
})

test('a question with no answer is dropped', () => {
  assert.deepEqual(parseQa('Q: Nothing follows this'), [])
})
