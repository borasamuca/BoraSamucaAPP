import { Link } from 'react-router-dom'
import { IconChevronRight } from './Icons'

export function SectionHeader({ title, to, linkLabel = 'Ver todos', id }: { title: string; to?: string; linkLabel?: string; id?: string }) {
  return (
    <div className="mb-3 flex items-end justify-between gap-3 md:mb-4">
      <h2 id={id} className="section-title">{title}</h2>
      {to && (
        <Link to={to} className="inline-flex min-h-11 items-center gap-0.5 text-sm font-semibold text-mata hover:text-oliva">
          {linkLabel} <IconChevronRight size={16} />
        </Link>
      )}
    </div>
  )
}

/** Cabeçalho das páginas internas, com montanha decorativa (como nas telas de referência). */
export function PageHeader({ title, subtitle, children, narrow }: { title: string; subtitle?: string; children?: React.ReactNode; narrow?: boolean }) {
  // narrow: páginas de coluna estreita (max-w-3xl), para o título alinhar com as caixas abaixo
  return (
    <div className={'container-page pt-6 md:pt-10' + (narrow ? ' max-w-3xl' : '')}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-mata md:text-4xl">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-grafite/75 md:text-base">{subtitle}</p>}
        </div>
        <svg viewBox="0 0 80 40" className="h-9 w-16 shrink-0 text-mata md:h-12 md:w-24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M2 36 26 8l12 15 9-10 31 23" />
          <path d="M22 13l4 3 4-3" />
        </svg>
      </div>
      {children}
    </div>
  )
}
