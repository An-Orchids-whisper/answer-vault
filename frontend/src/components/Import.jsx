import { FileInput } from 'lucide-react'
import { useState } from 'react'
import { parseQa } from '../lib/match.js'

export default function Import({ onImport, onCopied }) {
  const [text, setText] = useState('')
  const preview = parseQa(text)

  return (
    <div className="mx-auto w-full max-w-[900px] px-4 py-4">
      <p className="text-[13px] font-medium">Paste a form you have already filled</p>
      <p className="mt-1 text-xs muted">
        Lines that start with Q: or a number become questions, A: starts the answer, and lines after it stay in that
        answer.
      </p>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={10}
        placeholder={'Q1. Why this role?\nA: Because I have built this before.\n\nQ2. Notice period?\nA: Two weeks.'}
        className="field mt-2 resize-y font-mono text-[12.5px] leading-relaxed"
      />
      <div className="mt-2 flex items-center gap-2">
        <button
          className="btn-primary"
          disabled={preview.length === 0}
          onClick={() => {
            onImport(preview)
            setText('')
            onCopied(`${preview.length} answers imported`)
          }}
        >
          <FileInput size={13} strokeWidth={1.8} /> Import {preview.length || ''}
        </button>
        <span className="text-2xs muted">{preview.length} pair{preview.length === 1 ? '' : 's'} recognised</span>
      </div>
      {preview.length ? (
        <ul className="mt-3 space-y-1">
          {preview.slice(0, 5).map((item, i) => (
            <li key={i} className="truncate text-2xs muted">
              {item.question} → {item.answer.slice(0, 80)}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
