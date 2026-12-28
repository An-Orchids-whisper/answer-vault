import { BookMarked, FileInput, Moon, Search, Sun } from 'lucide-react'

const NAV = [
  { key: 'suggest', label: 'Find an answer', icon: Search },
  { key: 'vault', label: 'Vault', icon: BookMarked },
  { key: 'import', label: 'Import', icon: FileInput },
]

export default function Rail({ view, onView, count, theme, onTheme }) {
  return (
    <aside className="flex w-[196px] shrink-0 flex-col border-r hairline">
      <div className="flex h-12 items-center gap-2 px-3">
        <BookMarked size={16} className="text-accent" strokeWidth={2} />
        <span className="text-[13px] font-semibold tracking-tight">Answer Vault</span>
      </div>
      <nav className="mt-1 px-1.5">
        {NAV.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => onView(key)}
            className={`mb-0.5 flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-[13px] transition-colors ${
              view === key ? 'bg-[rgba(127,127,127,0.10)] font-medium' : 'muted hover:bg-[rgba(127,127,127,0.06)]'
            }`}
          >
            <Icon size={14} strokeWidth={1.8} />
            <span className="flex-1 text-left">{label}</span>
            {key === 'vault' ? <span className="font-mono text-2xs muted">{count}</span> : null}
          </button>
        ))}
      </nav>
      <div className="mt-auto border-t hairline p-1.5">
        <button
          onClick={onTheme}
          className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-[13px] muted hover:bg-[rgba(127,127,127,0.06)]"
        >
          {theme === 'dark' ? <Sun size={14} strokeWidth={1.8} /> : <Moon size={14} strokeWidth={1.8} />}
          <span>{theme === 'dark' ? 'Light mode' : 'Dark mode'}</span>
        </button>
        <p className="px-2 pb-1 pt-1 text-2xs leading-relaxed muted">
          The vault stays in this browser. Nothing is uploaded.
        </p>
      </div>
    </aside>
  )
}
