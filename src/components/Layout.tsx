import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useOnScroll, usePageTransition, useScrollReveal } from '../hooks/useMotion'
import { useFavorites } from '../hooks/useFavorites'
import { isDemoMode } from '../lib/config'
import { cn } from '../lib/utils'
import { IconBulb, IconCompass, IconFacebook, IconHeart, IconHome, IconInstagram, IconMap, IconMore, IconSearch, IconTiktok, IconYoutube } from './Icons'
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
  const { favs } = useFavorites()
  const [scrolled, setScrolled] = useState(false)
  useOnScroll(() => setScrolled(window.scrollY > 8))

  // Pílula amarela que desliza até o item escolhido do menu
  const navRef = useRef<HTMLElement>(null)
  const [pill, setPill] = useState<{ left: number; width: number } | null>(null)
  const [hover, setHover] = useState<{ left: number; width: number } | null>(null)
  useLayoutEffect(() => {
    const update = () => {
      const el = navRef.current?.querySelector<HTMLElement>('[data-active]')
      setPill(el ? { left: el.offsetLeft, width: el.offsetWidth } : null)
    }
    update()
    document.fonts?.ready.then(update).catch(() => {})
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [pathname])

  return (
    <header className={cn('sticky top-0 z-[1000] hidden text-areia-50 transition-[background-color,box-shadow] duration-300 md:block',
      scrolled ? 'bg-mata/95 shadow-[0_8px_24px_-8px_rgb(20_40_32/.55)] backdrop-blur-md' : 'bg-mata')}>
      <div className="container-page grid h-[72px] grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-4">
        <NavLink to="/" aria-label="BoraSamuca, página inicial" className="group anim-drop justify-self-start">
          <Logo variant="light" className="h-12 transition-transform duration-500 group-hover:-rotate-3 group-hover:scale-105" />
        </NavLink>

        <nav ref={navRef} aria-label="Principal" onMouseLeave={() => setHover(null)}
          className="anim-drop relative flex items-center rounded-full bg-white/[.07] p-1 ring-1 ring-white/10" style={{ '--d': '80ms' } as React.CSSProperties}>
          {/* Brilho suave que acompanha o mouse de item em item */}
          <span aria-hidden className={cn('absolute bottom-1 top-1 rounded-full bg-white/12 transition-[left,width,opacity] duration-300 ease-out', hover ? 'opacity-100' : 'opacity-0')}
            style={hover ?? undefined} />
          {pill && (
            <span aria-hidden className="absolute bottom-1 top-1 rounded-full bg-sol shadow-[0_4px_14px_-4px_rgb(244_176_0/.7)] transition-[left,width] duration-500 ease-[cubic-bezier(.3,1.3,.5,1)]"
              style={{ left: pill.left, width: pill.width }} />
          )}
          {NAV.map((n, i) => {
            const on = isActive(n)
            const Icon = n.icon
            return (
              <NavLink key={n.to} to={n.to} end={n.end} aria-current={on ? 'page' : undefined} data-active={on ? '' : undefined}
                onMouseEnter={(e) => setHover({ left: e.currentTarget.offsetLeft, width: e.currentTarget.offsetWidth })}
                onFocus={(e) => setHover({ left: e.currentTarget.offsetLeft, width: e.currentTarget.offsetWidth })}
                onBlur={() => setHover(null)}
                style={{ '--d': `${160 + i * 60}ms` } as React.CSSProperties}
                className={cn('anim-drop group relative z-10 flex h-10 items-center gap-2 rounded-full px-3.5 text-sm font-semibold transition-colors duration-300 lg:px-4',
                  on ? 'text-mata-900' : 'text-areia-50/85 hover:text-white')}>
                <span key={on ? 'on' : 'off'} className={cn('hidden lg:block', on && 'anim-hop')}>
                  <Icon size={18} strokeWidth={on ? 2.2 : 1.9} className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:rotate-[-8deg] group-hover:scale-110" />
                </span>
                {n.label}
              </NavLink>
            )
          })}
        </nav>

        <div className="anim-drop flex items-center justify-self-end gap-2" style={{ '--d': '120ms' } as React.CSSProperties}>
          {pathname !== '/' && pathname !== '/busca' && (
            <>
              <SearchBox size="sm" className="hidden w-56 text-grafite xl:block" placeholder="Buscar..." />
              <NavLink to="/busca" aria-label="Buscar" className="grid h-11 w-11 place-items-center rounded-full ring-1 ring-white/15 transition hover:bg-white/10 xl:hidden"><IconSearch size={20} /></NavLink>
            </>
          )}
          <NavLink to="/favoritos" aria-label={`Favoritos (${favs.length})`}
            className={({ isActive: on }) => cn('group relative grid h-11 w-11 place-items-center rounded-full ring-1 transition',
              on ? 'bg-sol text-mata-900 ring-sol' : 'ring-white/15 hover:bg-white/10 hover:ring-white/30')}>
            <IconHeart size={20} className="transition-transform duration-300 group-hover:scale-110" />
            {favs.length > 0 && (
              <span key={favs.length} className="anim-pop absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-sol px-1 text-[11px] font-bold text-mata-900 ring-2 ring-mata">
                {favs.length}
              </span>
            )}
          </NavLink>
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
