/**
 * match.js — the same matcher as backend/app/match.py, in the browser.
 *
 * The deployed demo is static, so the vault lives in local storage and the
 * scoring runs here. Same vocabulary folding, same containment score.
 */

const STOPWORDS = new Set(
  `a an and are as at be been being but by can could did do does for from had has have
   how i if in into is it its may me might must my of on or our should so some such than
   that the their them then there these they this those to was we were what where
   which who will with would you your yours please tell describe give share about
   us any more most much very just also`.split(/\s+/),
)

const SYNONYMS = {
  company: 'organisation', organisations: 'organisation', organization: 'organisation',
  firm: 'organisation', employer: 'organisation', startup: 'organisation',
  here: 'organisation', us: 'organisation',
  role: 'job', position: 'job', post: 'job', opening: 'job',
  join: 'work', joining: 'work', work: 'work', apply: 'work', applying: 'work', application: 'work',
  why: 'reason', reason: 'reason', motivation: 'reason', motivate: 'reason', motivates: 'reason', motivated: 'reason',
  strength: 'strength', strengths: 'strength', good: 'strength',
  weakness: 'weakness', weaknesses: 'weakness', improve: 'weakness',
  experience: 'experience', experienced: 'experience', background: 'experience',
  project: 'project', projects: 'project',
  salary: 'pay', stipend: 'pay', compensation: 'pay', ctc: 'pay',
  available: 'availability', availability: 'availability', notice: 'availability',
  start: 'availability', soon: 'availability', when: 'availability', date: 'availability',
  relocate: 'location', relocation: 'location', location: 'location', city: 'location',
  graduation: 'graduation', graduate: 'graduation', passing: 'graduation',
  internship: 'internship', intern: 'internship',
  skills: 'skill', skill: 'skill', technology: 'skill', technologies: 'skill',
  team: 'team', teammate: 'team', collaborate: 'team',
  challenge: 'challenge', difficult: 'challenge', hard: 'challenge',
  learn: 'learning', learning: 'learning', growth: 'learning',
}

const normalise = (text) => (text || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ')

export function terms(text) {
  return normalise(text)
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOPWORDS.has(w))
    .map((w) => SYNONYMS[w] || w)
}

export function score(question, storedQuestion) {
  const a = terms(question)
  const b = terms(storedQuestion)
  if (!a.length || !b.length) return 0
  const setA = new Set(a)
  const setB = new Set(b)
  let shared = 0
  for (const word of setA) if (setB.has(word)) shared += 1
  const containment = shared / Math.max(1, Math.min(setA.size, setB.size))

  const pairs = (list) => new Set(list.slice(1).map((word, i) => `${list[i]} ${word}`))
  const pairsA = pairs(a)
  const pairsB = pairs(b)
  const union = new Set([...pairsA, ...pairsB])
  let sharedPairs = 0
  for (const pair of pairsA) if (pairsB.has(pair)) sharedPairs += 1
  const bigram = union.size ? sharedPairs / union.size : 0

  return Math.round(Math.min(1, 0.75 * containment + 0.25 * bigram) * 10000) / 10000
}

export function suggest(question, answers, limit = 3, floor = 0.12) {
  return answers
    .map((item) => ({ ...item, score: score(question, item.question) }))
    .filter((item) => item.score >= floor)
    .sort((a, b) => b.score - a.score || b.answer.length - a.answer.length)
    .slice(0, limit)
}

const Q_START = /^\s*(?:q\s*\d*\s*[).:-]|question\s*\d*\s*[).:-]|\d+\s*[).])\s*/i
const A_START = /^\s*(?:a\s*[).:-]|answer\s*[).:-])\s*/i

/** Read pasted "Q: ..." / "A: ..." blocks (or numbered ones) into pairs. */
export function parseQa(text) {
  const items = []
  let question = null
  let buffer = []

  const flush = () => {
    if (question && buffer.length) {
      const answer = buffer.join(' ').trim()
      if (answer) items.push({ question: question.trim(), answer })
    }
    question = null
    buffer = []
  }

  for (const line of (text || '').split('\n')) {
    if (Q_START.test(line)) {
      flush()
      question = line.replace(Q_START, '').trim()
    } else if (A_START.test(line)) {
      buffer = [line.replace(A_START, '')]
    } else if (question !== null) {
      buffer.push(line.trim())
    }
  }
  flush()
  return items
}
