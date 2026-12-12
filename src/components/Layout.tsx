import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useEffect, useRef } from 'react'
import { usePageTransition, useScrollReveal } from '../hooks/useMotion'
import { isDemoMode } from '../lib/config'
import { cn } from '../lib/utils'
import { IconBulb, IconCompass, IconFacebook, IconHeart, IconHome, IconInstagram, IconMap, IconMore, IconTiktok, IconYoutube } from './Icons'
import { useConfig } from '../hooks/useConfig'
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
              <span className={cn('absolute inset-x-3.5 -bottom-0.5 h-[3px] origin-center rounded-full bg-sol transition-transform duration-300', isActive(n) ? 'scale-x-100' : 'scale-x-0')} aria-hidden />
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
                <span key={on ? 'on' : 'off'} className={on ? 'anim-hop' : ''}><Icon size={23} strokeWidth={on ? 2.2 : 1.8} /></span>
                <span>{n.label}</span>
                <span className={cn('h-[3px] rounded-full bg-sol transition-all duration-300', on ? 'w-6 opacity-100' : 'w-0 opacity-0')} aria-hidden />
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
  const mainRef = useRef<HTMLElement>(null)
  useScrollReveal(mainRef)
  usePageTransition(mainRef)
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
      <main id="conteudo" ref={mainRef} className={cn('flex-1', fullBleed ? '' : 'pb-safe')}>
        <Outlet />
      </main>
      {!fullBleed && <Footer />}
      <BottomNav />
      <Toaster />
    </div>
  )
}

const FOOTER_COLS = [
  {
    title: 'BoraSamuca',
    links: [
      { to: '/sobre', label: 'Sobre' },
      { to: '/explorar', label: 'Explorar destinos' },
      { to: '/rotas', label: 'Rotas' },
      { to: '/dicas', label: 'Dicas' },
    ],
  },
  {
    title: 'Ajuda',
    links: [
      { to: '/mais', label: 'Fale conosco' },
      { to: '/privacidade', label: 'Política de privacidade' },
      { to: '/termos', label: 'Termos de uso' },
    ],
  },
]

function Footer() {
  const { data: cfg } = useConfig()
  const redes = cfg?.redes_sociais ?? {}
  const socials = [
    { label: 'Instagram', icon: IconInstagram, url: redes.instagram || 'https://www.instagram.com/borasamuca' },
    { label: 'YouTube', icon: IconYoutube, url: redes.youtube || 'https://www.youtube.com/@borasamuca' },
    { label: 'TikTok', icon: IconTiktok, url: redes.tiktok || 'https://www.tiktok.com/@borasamuca' },
    { label: 'Facebook', icon: IconFacebook, url: redes.facebook },
  ].filter((s) => s.url)

  return (
    <footer className="hidden bg-mata-900 text-areia-50/75 md:block">
      <div className="container-page grid grid-cols-[1.4fr_1fr_1fr] gap-10 py-12 text-sm">
        <div>
          <Logo variant="light" className="h-12" />
          {socials.length > 0 && (
            <ul className="mt-4 flex gap-2.5">
              {socials.map((s) => (
                <li key={s.label}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.label} title={s.label}
                    className="grid h-9 w-9 place-items-center rounded-full bg-areia-50 text-mata-900 transition hover:bg-sol">
                    <s.icon size={17} />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
        {FOOTER_COLS.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <ul className="space-y-3">
              {col.links.map((l) => (
                <li key={l.to}><NavLink to={l.to} className="hover:text-sol">{l.label}</NavLink></li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-white/10">
        <p className="container-page py-4 text-center text-xs text-areia-50/50">Desenvolvido por BoraSamuca © {new Date().getFullYear()}</p>
      </div>
    </footer>
  )
}
