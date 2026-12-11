import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { isDemoMode } from '../lib/config'
import { cn } from '../lib/utils'
import { IconBulb, IconCompass, IconHeart, IconHome, IconMap, IconMore } from './Icons'
import { Logo } from './Logo'
import { SearchBox } from './SearchBox'
import { Toaster } from './Toast'

export const NAV = [
  { to: '/', label: 'Início', icon: IconHome, end: true },
  { to: '/explorar', label: 'Explorar', icon: IconCompass, match: ['/explorar', '/destinos', '/rotas'] },
  { to: '/mapa', label: 'Mapa', icon: IconMap },
  { to: '/dicas', label: 'Dicas', icon: IconBulb },
  { to: '/mais', label: 'Mais', icon: IconMore, match: ['/mais', '/favoritos', '/sobre', '/privacidade', '/termos'] },
]

function useIsActive() {
  const { pathname } = useLocation()
  return (item: (typeof NAV)[number]) =>
    item.end ? pathname === item.to : (item.match ?? [item.to]).some((m) => pathname === m || pathname.startsWith(m + '/'))
}

function DesktopHeader() {
  const isActive = useIsActive()
  const { pathname } = useLocation()
  return (
    <header className="sticky top-0 z-[1000] hidden bg-mata text-areia-50 shadow-md md:block">
      <div className="container-page flex h-[72px] items-center gap-6">
        <NavLink to="/" aria-label="BoraSamuca, página inicial" className="shrink-0"><Logo variant="light" className="h-12" /></NavLink>
        <nav aria-label="Principal" className="flex items-center gap-1">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end}
              className={cn('relative rounded-full px-3.5 py-2 text-sm font-semibold transition hover:bg-white/10', isActive(n) ? 'text-sol' : 'text-areia-50/90')}
              aria-current={isActive(n) ? 'page' : undefined}>
              {n.label}
              {isActive(n) && <span className="absolute inset-x-3.5 -bottom-0.5 h-[3px] rounded-full bg-sol" aria-hidden />}
            </NavLink>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          {pathname !== '/' && pathname !== '/busca' && <SearchBox size="sm" className="w-72 text-grafite lg:w-80" placeholder="Buscar no BoraSamuca" />}
          <NavLink to="/favoritos" aria-label="Favoritos" className="grid h-11 w-11 place-items-center rounded-full hover:bg-white/10"><IconHeart size={21} /></NavLink>
        </div>
      </div>
    </header>
  )
}

function BottomNav() {
  const isActive = useIsActive()
  return (
    <nav aria-label="Principal" className="fixed inset-x-0 bottom-0 z-[1000] border-t border-areia-300 bg-areia-50/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden">
      <ul className="grid grid-cols-5">
        {NAV.map((n) => {
          const on = isActive(n)
          const Icon = n.icon
          return (
            <li key={n.to}>
              <NavLink to={n.to} end={n.end} aria-current={on ? 'page' : undefined}
                className={cn('flex h-16 flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition', on ? 'text-mata' : 'text-grafite/55')}>
                <Icon size={23} strokeWidth={on ? 2.2 : 1.8} />
                <span>{n.label}</span>
                <span className={cn('h-[3px] w-6 rounded-full transition', on ? 'bg-sol' : 'bg-transparent')} aria-hidden />
              </NavLink>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}

export function Layout() {
  const { pathname } = useLocation()
  const fullBleed = pathname === '/mapa'
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[3000] focus:rounded-full focus:bg-sol focus:px-4 focus:py-2 focus:font-semibold">
        Pular para o conteúdo
      </a>
      <ScrollToTop />
      <DesktopHeader />
      {isDemoMode && !fullBleed && (
        <div className="bg-sol/90 px-4 py-1.5 text-center text-[11px] font-semibold text-grafite">
          Versão de demonstração · os conteúdos marcados como “Demonstração” ainda não foram verificados
        </div>
      )}
      <main id="conteudo" className={cn('flex-1', fullBleed ? '' : 'pb-safe')}>
        <Outlet />
      </main>
      {!fullBleed && <Footer />}
      <BottomNav />
      <Toaster />
    </div>
  )
}

const FOOTER_LINKS = [
  { to: '/sobre', label: 'Sobre' },
  { to: '/rotas', label: 'Rotas' },
  { to: '/favoritos', label: 'Favoritos' },
  { to: '/privacidade', label: 'Privacidade' },
  { to: '/termos', label: 'Termos de uso' },
]

function Footer() {
  return (
    <footer className="hidden bg-mata-900 text-areia-50/80 md:block">
      <div className="container-page flex items-start justify-between gap-10 py-10 text-sm">
        <div className="max-w-xs">
          <Logo variant="light" className="h-12" />
          <p className="mt-4 font-semibold text-areia-50">Bora descobrir o próximo destino.</p>
        </div>
        <nav aria-label="Rodapé">
          <p className="mb-3 text-xs font-bold uppercase tracking-wider text-sol">Navegue</p>
          <ul className="space-y-2">
            {FOOTER_LINKS.map((l) => (
              <li key={l.to}><NavLink to={l.to} className="hover:text-sol">{l.label}</NavLink></li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="border-t border-white/10">
        <p className="container-page py-4 text-xs text-areia-50/50">© {new Date().getFullYear()} BoraSamuca</p>
      </div>
    </footer>
  )
}
