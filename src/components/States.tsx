import { Link } from 'react-router-dom'
import { IconMountains } from './Icons'

export function Spinner({ label = 'Carregando…' }: { label?: string }) {
  return (
    <div role="status" className="flex items-center justify-center gap-3 py-12 text-sm font-medium text-oliva">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-oliva/30 border-t-mata" aria-hidden />
      {label}
    </div>
  )
}

export function SkeletonCard({ className = 'h-64' }: { className?: string }) {
  return <div className={'animate-pulse rounded-2xl bg-areia-200/70 ' + className} aria-hidden />
}

export function SkeletonGrid({ n = 6, className = 'h-72' }: { n?: number; className?: string }) {
  return (
    <div role="status" aria-label="Carregando" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: n }).map((_, i) => <SkeletonCard key={i} className={className} />)}
    </div>
  )
}

export function EmptyState({ title, text, action }: { title: string; text?: string; action?: { to: string; label: string } }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border-2 border-dashed border-areia-300 px-6 py-12 text-center">
      <IconMountains size={44} className="text-oliva" />
      <p className="mt-3 text-base font-bold text-mata">{title}</p>
      {text && <p className="mt-1 max-w-sm text-sm text-grafite/70">{text}</p>}
      {action && <Link to={action.to} className="btn-primary mt-5">{action.label}</Link>}
    </div>
  )
}

export function ErrorState({ error, onRetry }: { error: Error | null; onRetry?: () => void }) {
  const offline = typeof navigator !== 'undefined' && !navigator.onLine
  return (
    <div role="alert" className="rounded-2xl border border-red-300 bg-red-50 px-5 py-6 text-center">
      <p className="font-bold text-red-800">{offline ? 'Você está sem conexão' : 'Não foi possível carregar'}</p>
      <p className="mt-1 text-sm text-red-900/80">
        {offline ? 'Os conteúdos do BoraSamuca precisam de internet. Verifique sua conexão e tente de novo.' : error?.message || 'Tente novamente em instantes.'}
      </p>
      {onRetry && <button onClick={onRetry} className="btn-primary mt-4">Tentar novamente</button>}
    </div>
  )
}

export function DemoBadge({ className = '' }: { className?: string }) {
  return (
    <span title="Conteúdo de demonstração: informações ainda não verificadas"
      className={'inline-flex items-center rounded-full bg-sol px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-grafite ' + className}>
      Demonstração
    </span>
  )
}
