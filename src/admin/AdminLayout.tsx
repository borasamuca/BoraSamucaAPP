import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { IconBulb, IconCompass, IconEye, IconHome, IconLogout, IconMore, IconRoute, IconX, IconFilter, IconEdit } from '../components/Icons'
import { Logo } from '../components/Logo'
import { Toaster, toast } from '../components/Toast'
import { isDemoMode, isPreviewBuild } from '../lib/config'
import { cn } from '../lib/utils'
import { resetDemoData } from '../services/providers/localProvider'
import { useAdminAuth } from './AdminAuth'
import { afterChange } from './lib'

const LINKS = [
  { to: '/admin', label: 'Dashboard', icon: IconHome, end: true },
  { to: '/admin/destinos', label: 'Destinos', icon: IconCompass },
  { to: '/admin/rotas', label: 'Rotas', icon: IconRoute },
  { to: '/admin/artigos', label: 'Artigos', icon: IconBulb },
  { to: '/admin/categorias', label: 'Categorias', icon: IconFilter },
  { to: '/admin/inicio', label: 'Página inicial', icon: IconEdit },
  { to: '/admin/configuracoes', label: 'Configurações', icon: IconMore },
]

export function AdminLayout() {
  const { session, signOut } = useAdminAuth()
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()

  const nav = (
    <nav aria-label="Painel" className="flex flex-col gap-1">
      {LINKS.map(({ to, label, icon: Icon, end }) => (
        <NavLink key={to} to={to} end={end} onClick={() => setOpen(false)}
          className={({ isActive }) => cn('flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold transition', isActive ? 'bg-sol text-grafite' : 'text-areia-50/85 hover:bg-white/10')}>
          <Icon size={19} />{label}
        </NavLink>
      ))}
      <hr className="my-3 border-white/15" />
      {isPreviewBuild ? (
        <NavLink to="/" className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold text-areia-50/85 hover:bg-white/10"><IconEye size={19} />Ver site</NavLink>
      ) : (
        <a href="/" target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold text-areia-50/85 hover:bg-white/10"><IconEye size={19} />Ver site</a>
      )}
      <button onClick={async () => { await signOut(); navigate('/admin/login') }} className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-left text-sm font-semibold text-areia-50/85 hover:bg-white/10"><IconLogout size={19} />Sair</button>
      {isDemoMode && (
        <button onClick={() => { if (confirm('Restaurar todos os dados de demonstração? Suas alterações locais serão perdidas.')) { resetDemoData(); afterChange(); toast('Dados de demonstração restaurados'); navigate('/admin') } }}
          className="mt-2 rounded-xl border border-white/20 px-3 py-2 text-left text-xs text-areia-50/70 hover:bg-white/10">Restaurar dados de demonstração</button>
      )}
    </nav>
  )

  return (
    <div className="min-h-dvh bg-areia md:flex">
      <Helmet><title>Painel | BoraSamuca</title><meta name="robots" content="noindex,nofollow" /></Helmet>
      <aside className="hidden w-64 shrink-0 bg-mata p-4 text-areia-50 md:sticky md:top-0 md:block md:h-dvh md:overflow-y-auto">
        <Logo variant="light" className="h-11" />
        <p className="mb-5 mt-1 text-[11px] font-semibold uppercase tracking-widest text-sol">Painel administrativo</p>
        {nav}
        <p className="mt-6 truncate text-xs text-areia-50/60">{session?.email}</p>
      </aside>

      <header className="sticky top-0 z-[1000] flex h-14 items-center justify-between bg-mata px-3 text-areia-50 md:hidden">
        <Logo variant="light" className="h-9" />
        <button onClick={() => setOpen(true)} aria-label="Abrir menu" className="grid h-11 w-11 place-items-center"><IconMore /></button>
      </header>
      {open && (
        <div className="fixed inset-0 z-[2000] bg-grafite/50 md:hidden" onClick={() => setOpen(false)}>
          <div className="h-full w-72 overflow-y-auto bg-mata p-4 text-areia-50" onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex justify-between"><Logo variant="light" className="h-10" /><button onClick={() => setOpen(false)} aria-label="Fechar menu" className="grid h-11 w-11 place-items-center"><IconX /></button></div>
            {nav}
          </div>
        </div>
      )}

      <main className="min-w-0 flex-1 px-4 pb-4 pt-5 md:px-8 md:pt-8">
        {isDemoMode && (
          <p className="mb-4 rounded-xl bg-sol/25 px-4 py-2.5 text-xs font-semibold text-grafite">
            Modo demonstração: as alterações ficam salvas apenas neste navegador. Conecte o Supabase (arquivo .env) para publicar de verdade.
          </p>
        )}
        <Outlet />
      </main>
      <Toaster />
    </div>
  )
}
