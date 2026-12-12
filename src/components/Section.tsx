import { Link } from 'react-router-dom'
import { IconChevronRight } from './Icons'
import montanha from '../assets/montanha.png'

export function SectionHeader({ title, to, linkLabel = 'Ver todos', id }: { title: string; to?: string; linkLabel?: string; id?: string }) {
  return (
    <div className="mb-3 flex items-end justify-between gap-3 md:mb-4">
      <h2 id={id} data-reveal className="section-title title-mark">{title}</h2>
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
        <img src={montanha} alt="" aria-hidden className="h-9 w-auto shrink-0 md:h-12" />
      </div>
      {children}
    </div>
  )
}
