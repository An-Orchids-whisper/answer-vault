import { Copy, Search } from 'lucide-react'
import { useState } from 'react'
import { suggest } from '../lib/match.js'

export default function Suggest({ answers, onCopied }) {
  const [question, setQuestion] = useState('')
  const [matches, setMatches] = useState(null)

  const run = () => {
    if (question.trim().length < 3) return
    setMatches(suggest(question, answers))
  }

  const copy = async (text) => {
    try {
      await navigator.clipboard.writeText(text)
      onCopied('Answer copied')
    } catch {
      onCopied('Copy failed, select the text instead')
    }
  }

  return (
    <div className="mx-auto w-full max-w-[900px] px-4 py-4">
      <label className="mb-1.5 block text-[13px] font-medium">The question on the form</label>
      <div className="flex gap-2">
        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && run()}
          placeholder="Why this company?"
          className="field flex-1"
        />
        <button className="btn-primary" onClick={run} disabled={question.trim().length < 3}>
          <Search size={13} strokeWidth={2} /> Find
        </button>
      </div>

      {matches === null ? (
        <p className="mt-6 text-xs muted">
          {answers.length
            ? `${answers.length} answers in the vault. Ask something and the closest ones come back with their score.`
            : 'The vault is empty. Add an answer, or import a form you have already filled.'}
        </p>
      ) : matches.length === 0 ? (
        <div className="mt-6 rounded-md border hairline p-4">
          <p className="text-sm font-medium">No answer fits this one</p>
          <p className="mt-1 text-xs muted">
            Better than a wrong answer. Write it once, save it, and it will be here next time.
          </p>
        </div>
      ) : (
        <ul className="mt-4 space-y-2">
          {matches.map((item) => (
            <li key={item.id} className="rounded-md border hairline">
              <div className="flex items-center gap-2 border-b hairline px-3 py-1.5">
                <span className="truncate text-[13px] font-medium">{item.question}</span>
                <span className="ml-auto font-mono text-2xs muted">{item.score.toFixed(2)}</span>
                <button className="btn h-6 px-2" onClick={() => copy(item.answer)} title="Copy answer">
                  <Copy size={12} strokeWidth={1.8} /> Copy
                </button>
              </div>
              <p className="whitespace-pre-wrap px-3 py-2 text-[13px] leading-relaxed">{item.answer}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
