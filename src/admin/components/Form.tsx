import { cn } from '../../lib/utils'

export function Field({ label, htmlFor, error, hint, required, children, className }: {
  label: string; htmlFor?: string; error?: string; hint?: string; required?: boolean; children: React.ReactNode; className?: string
}) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="label">{label}{required && <span className="text-red-700"> *</span>}</label>
      {children}
      {hint && !error && <p className="mt-1 text-xs text-grafite/55">{hint}</p>}
      {error && <p role="alert" className="mt-1 text-xs font-semibold text-red-700">{error}</p>}
    </div>
  )
}

export function Card({ title, children, className, actions }: { title?: string; children: React.ReactNode; className?: string; actions?: React.ReactNode }) {
  return (
    <section className={cn('rounded-2xl bg-white/80 p-4 shadow-card md:p-5', className)}>
      {(title || actions) && (
        <div className="mb-4 flex items-center justify-between gap-2">
          {title && <h2 className="font-bold text-mata">{title}</h2>}
          {actions}
        </div>
      )}
      {children}
    </section>
  )
}

export function Toggle({ checked, onChange, label, id }: { checked: boolean; onChange: (v: boolean) => void; label: string; id?: string }) {
  return (
    <label htmlFor={id} className="inline-flex min-h-11 cursor-pointer items-center gap-3 text-sm font-semibold">
      <input id={id} type="checkbox" className="peer sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="relative h-6 w-11 rounded-full bg-areia-300 transition peer-checked:bg-mata peer-focus-visible:ring-2 peer-focus-visible:ring-sol after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition peer-checked:after:translate-x-5" />
      {label}
    </label>
  )
}

export function StatusBadge({ status }: { status: string }) {
  return (
    <span className={cn('inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide',
      status === 'publicado' ? 'bg-emerald-100 text-emerald-800' : 'bg-areia-200 text-grafite/70')}>
      {status === 'publicado' ? 'Publicado' : 'Rascunho'}
    </span>
  )
}

/** Campo de lista de palavras (tags) separadas por vírgula. */
export function TagsInput({ value, onChange, id, placeholder }: { value: string[]; onChange: (v: string[]) => void; id?: string; placeholder?: string }) {
  return (
    <input id={id} className="input" placeholder={placeholder}
      defaultValue={value.join(', ')}
      onBlur={(e) => onChange(e.target.value.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean))} />
  )
}

export function FormActions({ saving, onCancel, dirty }: { saving: boolean; onCancel: () => void; dirty?: boolean }) {
  return (
    <div className="sticky bottom-0 z-10 -mx-4 mt-6 flex items-center justify-end gap-2 border-t border-areia-300 bg-areia/95 px-4 py-3 backdrop-blur md:-mx-8 md:px-8">
      {dirty && <span className="mr-auto text-xs font-semibold text-oliva">Alterações não salvas</span>}
      <button type="button" onClick={onCancel} className="btn-ghost">Cancelar</button>
      <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Salvando…' : 'Salvar'}</button>
    </div>
  )
}
