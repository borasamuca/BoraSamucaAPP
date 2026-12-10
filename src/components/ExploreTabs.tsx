import { NavLink } from 'react-router-dom'
import { cn } from '../lib/utils'

export function ExploreTabs() {
  const cls = ({ isActive }: { isActive: boolean }) =>
    cn('flex-1 rounded-full px-4 py-2 text-center text-sm font-semibold transition', isActive ? 'bg-mata text-areia-50 shadow' : 'text-mata hover:bg-mata/10')
  return (
    <nav aria-label="Seções de exploração" className="mt-4 flex max-w-xs gap-1 rounded-full border border-areia-300 bg-areia-50 p-1">
      <NavLink to="/explorar" className={cls}>Destinos</NavLink>
      <NavLink to="/rotas" className={cls}>Rotas</NavLink>
    </nav>
  )
}
