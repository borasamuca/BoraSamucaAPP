import { useEffect, useId, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useRecentSearches } from '../hooks/useRecentSearches'
import { useTypewriter } from '../hooks/useMotion'
import { KIND_LABEL, searchAll, type SearchItem } from '../lib/search'
import { cn } from '../lib/utils'
import { CategoryIcon } from './CategoryIcon'
import { IconArrowRight, IconHistory, IconSearch, IconX } from './Icons'

/**
 * Campo de busca global com sugestões durante a digitação, histórico local
 * e navegação por teclado (setas, Enter, Esc) seguindo o padrão combobox.
 */
export function SearchBox({ initial = '', size = 'lg', autoFocus, className, placeholder = 'Buscar destinos, cidades, cachoeiras, estradas...', hints }: {
  initial?: string; size?: 'lg' | 'sm'; autoFocus?: boolean; className?: string; placeholder?: string
  /** Exemplos que se "digitam" sozinhos no campo vazio (usado no Início). */
  hints?: string[]
}) {
  const [q, setQ] = useState(initial)
  const [focused, setFocused] = useState(false)
  const typed = useTypewriter(hints ?? [], !!hints && !focused && !q)
  const [open, setOpen] = useState(false)
  const [results, setResults] = useState<SearchItem[]>([])
  const [active, setActive] = useState(-1)
  const [loading, setLoading] = useState(false)
  const recent = useRecentSearches()
  const navigate = useNavigate()
  const listId = useId()
  const wrap = useRef<HTMLDivElement>(null)

  useEffect(() => setQ(initial), [initial])

  useEffect(() => {
    if (q.trim().length < 2) {
      setResults([])
      return
    }
    setLoading(true)
    const t = setTimeout(() => {
      searchAll(q, 8).then(setResults).catch(() => setResults([])).finally(() => setLoading(false))
    }, 160)
    return () => clearTimeout(t)
  }, [q])

  useEffect(() => {
    const onDoc = (e: MouseEvent) => { if (!wrap.current?.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [])

  const showRecent = q.trim().length < 2 && recent.items.length > 0
  const options: { key: string; label: string; sub?: string; go: () => void; icon?: string; recent?: boolean }[] = showRecent
    ? recent.items.map((r) => ({ key: 'r:' + r, label: r, recent: true, go: () => submit(r) }))
    : results.map((r) => ({
        key: r.kind + r.id, label: r.title, sub: `${KIND_LABEL[r.kind]} · ${r.subtitle}`, icon: r.icon,
        go: () => { recent.add(q); setOpen(false); navigate(r.href) },
      }))

  function submit(term = q) {
    const t = term.trim()
    if (!t) return
    recent.add(t)
    setOpen(false)
    navigate(`/busca?q=${encodeURIComponent(t)}`)
  }

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); setActive((a) => Math.min(a + 1, options.length - 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, -1)) }
    else if (e.key === 'Escape') setOpen(false)
    else if (e.key === 'Enter') {
      e.preventDefault()
      if (active >= 0 && options[active]) options[active].go()
      else submit()
    }
  }

  const expanded = open && (options.length > 0 || (q.trim().length >= 2 && !loading))

  return (
    <div ref={wrap} className={cn('relative', className)}>
      <form role="search" onSubmit={(e) => { e.preventDefault(); submit() }}
        className={cn('flex items-center gap-2 rounded-full border border-areia-300 bg-areia-50 shadow-card focus-within:border-mata focus-within:ring-2 focus-within:ring-mata/20',
          size === 'lg' ? 'h-14 pl-5 pr-2' : 'h-11 pl-4 pr-1.5')}>
        <IconSearch size={size === 'lg' ? 22 : 18} className="shrink-0 text-mata" />
        <input
          value={q}
          onChange={(e) => { setQ(e.target.value); setOpen(true); setActive(-1) }}
          onFocus={() => { setOpen(true); setFocused(true) }}
          onBlur={() => setFocused(false)}
          onKeyDown={onKey}
          autoFocus={autoFocus}
          placeholder={hints && !focused ? `Buscar ${typed}▏` : placeholder}
          aria-label="Buscar no BoraSamuca"
          role="combobox"
          aria-expanded={expanded}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
          enterKeyHint="search"
          className="min-w-0 flex-1 bg-transparent text-[15px] text-grafite placeholder:text-grafite/50 focus:outline-none"
        />
        {q && (
          <button type="button" onClick={() => { setQ(''); setActive(-1) }} aria-label="Limpar busca" className="grid h-9 w-9 place-items-center rounded-full text-grafite/50 hover:text-grafite">
            <IconX size={18} />
          </button>
        )}
        <button type="submit" aria-label="Buscar" className={cn('grid shrink-0 place-items-center rounded-full bg-mata text-areia-50 hover:bg-mata-700', size === 'lg' ? 'h-10 w-10' : 'h-8 w-8')}>
          <IconArrowRight size={18} />
        </button>
      </form>

      {expanded && (
        <div className="absolute inset-x-0 top-full z-[1100] mt-2 overflow-hidden rounded-2xl border border-areia-300 bg-areia-50 shadow-xl">
          {showRecent && (
            <div className="flex items-center justify-between px-4 pb-1 pt-3">
              <span className="text-xs font-bold uppercase tracking-wide text-oliva">Pesquisas recentes</span>
              <button onClick={recent.clear} className="text-xs font-semibold text-mata hover:underline">Limpar</button>
            </div>
          )}
          <ul id={listId} role="listbox" className="max-h-[60vh] overflow-y-auto py-1">
            {options.map((o, i) => (
              <li key={o.key} id={`${listId}-${i}`} role="option" aria-selected={i === active}
                onMouseDown={(e) => { e.preventDefault(); o.go() }}
                onMouseEnter={() => setActive(i)}
                className={cn('flex cursor-pointer items-center gap-3 px-4 py-2.5', i === active && 'bg-mata/8')}>
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-mata/10 text-mata">
                  {o.recent ? <IconHistory size={17} /> : <CategoryIcon name={o.icon ?? 'pin'} size={18} />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">{o.label}</span>
                  {o.sub && <span className="block truncate text-xs text-grafite/60">{o.sub}</span>}
                </span>
                {o.recent && (
                  <button onMouseDown={(e) => { e.preventDefault(); e.stopPropagation(); recent.remove(o.label) }}
                    aria-label={`Remover ${o.label} do histórico`} className="grid h-8 w-8 place-items-center rounded-full text-grafite/40 hover:text-grafite">
                    <IconX size={15} />
                  </button>
                )}
              </li>
            ))}
            {!showRecent && results.length === 0 && q.trim().length >= 2 && !loading && (
              <li className="px-4 py-4 text-sm text-grafite/70">Nenhuma sugestão para “{q}”. Pressione Enter para ver todos os resultados.</li>
            )}
          </ul>
          {!showRecent && results.length > 0 && (
            <button onMouseDown={(e) => { e.preventDefault(); submit() }} className="flex w-full items-center justify-center gap-2 border-t border-areia-300 py-3 text-sm font-semibold text-mata hover:bg-mata/5">
              Ver todos os resultados <IconArrowRight size={16} />
            </button>
          )}
        </div>
      )}
    </div>
  )
}
