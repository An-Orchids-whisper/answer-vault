import { useCallback, useEffect, useMemo, useState } from 'react'
import Rail from './components/Rail.jsx'
import Suggest from './components/Suggest.jsx'
import Vault from './components/Vault.jsx'
import Import from './components/Import.jsx'

const STORAGE_KEY = 'answer-vault.items.v1'
const THEME_KEY = 'answer-vault.theme'

function load() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
  } catch {
    return []
  }
}

export default function App() {
  const [answers, setAnswers] = useState(load)
  const [view, setView] = useState('suggest')
  const [theme, setTheme] = useState(() => localStorage.getItem(THEME_KEY) || 'dark')
  const [flash, setFlash] = useState('')

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(answers))
  }, [answers])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    localStorage.setItem(THEME_KEY, theme)
  }, [theme])

  useEffect(() => {
    if (!flash) return
    const timer = setTimeout(() => setFlash(''), 2500)
    return () => clearTimeout(timer)
  }, [flash])

  const onAdd = useCallback((item) => {
    setAnswers((prev) => [{ ...item, id: `${Date.now()}` }, ...prev])
    setFlash('Saved')
  }, [])

  const onImport = useCallback((items) => {
    setAnswers((prev) => [...items.map((item, i) => ({ ...item, id: `${Date.now()}-${i}` })), ...prev])
  }, [])

  const onDelete = useCallback((id) => {
    setAnswers((prev) => prev.filter((a) => a.id !== id))
  }, [])

  const body = useMemo(() => {
    if (view === 'vault') return <Vault answers={answers} onAdd={onAdd} onDelete={onDelete} />
    if (view === 'import') return <Import onImport={onImport} onCopied={setFlash} />
    return <Suggest answers={answers} onCopied={setFlash} />
  }, [view, answers, onAdd, onImport, onDelete])

  return (
    <div className="flex h-full">
      <Rail
        view={view}
        onView={setView}
        count={answers.length}
        theme={theme}
        onTheme={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      />
      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-12 shrink-0 items-center gap-2 border-b hairline px-4">
          <h1 className="text-[13px] font-medium">
            {view === 'vault' ? 'Everything you have written' : view === 'import' ? 'Import a filled form' : 'Find the answer you already wrote'}
          </h1>
          <span className="ml-auto font-mono text-2xs muted">{answers.length} answers</span>
        </header>
        {flash ? (
          <div className="border-b hairline bg-accent-soft px-4 py-1.5 text-xs" role="status">
            {flash}
          </div>
        ) : null}
        <div className="flex-1 overflow-auto">{body}</div>
      </main>
    </div>
  )
}
