import { Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'

export default function Vault({ answers, onAdd, onDelete }) {
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState('')
  const [filter, setFilter] = useState('')

  const save = () => {
    if (question.trim().length < 3 || !answer.trim()) return
    onAdd({ question: question.trim(), answer: answer.trim() })
    setQuestion('')
    setAnswer('')
  }

  const shown = answers.filter((a) =>
    filter ? `${a.question} ${a.answer}`.toLowerCase().includes(filter.toLowerCase()) : true,
  )

  return (
    <div className="mx-auto w-full max-w-[900px] px-4 py-4">
      <div className="rounded-md border hairline">
        <div className="border-b hairline px-3 py-2 text-[13px] font-medium">Add an answer</div>
        <div className="space-y-2 p-3">
          <input value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Question, as the form asks it" className="field" />
          <textarea value={answer} onChange={(e) => setAnswer(e.target.value)} rows={3} placeholder="Your answer" className="field resize-y" />
          <button className="btn-primary" onClick={save} disabled={question.trim().length < 3 || !answer.trim()}>
            <Plus size={13} strokeWidth={2} /> Save to vault
          </button>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2">
        <input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Filter" className="field h-8 w-56 text-[13px]" />
        <span className="text-2xs muted">{shown.length} shown</span>
      </div>

      <ul className="mt-2 divide-y divide-[color:var(--line)] rounded-md border hairline">
        {shown.map((item) => (
          <li key={item.id} className="group flex items-start gap-3 px-3 py-2">
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-medium">{item.question}</p>
              <p className="mt-0.5 line-clamp-2 text-2xs muted">{item.answer}</p>
            </div>
            <button
              onClick={() => onDelete(item.id)}
              className="rounded p-1 muted opacity-0 hover:text-red-500 group-hover:opacity-100"
              title="Remove"
            >
              <Trash2 size={13} strokeWidth={1.8} />
            </button>
          </li>
        ))}
        {shown.length === 0 ? <li className="px-3 py-6 text-center text-xs muted">Nothing here yet.</li> : null}
      </ul>
    </div>
  )
}
