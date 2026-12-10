import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { Logo } from '../../components/Logo'
import { isDemoMode } from '../../lib/config'
import { DEMO_ADMIN } from '../../services/providers/localProvider'
import { useAdminAuth } from '../AdminAuth'

export default function Login() {
  const { session, signIn } = useAdminAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const navigate = useNavigate()
  const from = (useLocation().state as { from?: string } | null)?.from ?? '/admin'
  if (session?.isAdmin) return <Navigate to={from} replace />

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErr('')
    if (!/^\S+@\S+\.\S+$/.test(email)) return setErr('Informe um e-mail válido.')
    if (password.length < 6) return setErr('A senha deve ter pelo menos 6 caracteres.')
    setBusy(true)
    try { await signIn(email.trim(), password); navigate(from, { replace: true }) } catch (x) { setErr((x as Error).message) } finally { setBusy(false) }
  }

  return (
    <div className="grid min-h-dvh place-items-center bg-mata px-4">
      <Helmet><title>Entrar | Painel BoraSamuca</title><meta name="robots" content="noindex,nofollow" /></Helmet>
      <div className="w-full max-w-sm">
        <div className="mb-6 flex justify-center"><Logo variant="light" className="h-16" /></div>
        <form onSubmit={submit} className="rounded-3xl bg-areia-50 p-6 shadow-2xl" noValidate>
          <h1 className="text-xl font-extrabold text-mata">Painel administrativo</h1>
          <p className="mt-1 text-sm text-grafite/70">Acesso restrito à equipe. Visitantes não precisam de conta.</p>
          <label className="mt-5 block"><span className="label">E-mail</span>
            <input type="email" autoComplete="username" className="input" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>
          <label className="mt-3 block"><span className="label">Senha</span>
            <input type="password" autoComplete="current-password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </label>
          {err && <p role="alert" className="mt-3 text-sm font-semibold text-red-700">{err}</p>}
          <button type="submit" disabled={busy} className="btn-primary mt-5 w-full">{busy ? 'Entrando…' : 'Entrar'}</button>
          {isDemoMode && (
            <div className="mt-4 rounded-xl bg-sol/20 p-3 text-xs text-grafite/85">
              <strong>Modo demonstração</strong> (sem banco conectado):<br />e-mail <code>{DEMO_ADMIN.email}</code><br />senha <code>{DEMO_ADMIN.password}</code>
              <button type="button" onClick={() => { setEmail(DEMO_ADMIN.email); setPassword(DEMO_ADMIN.password) }} className="mt-2 block font-bold text-mata underline">Preencher</button>
            </div>
          )}
        </form>
        <Link to="/" className="mt-5 block text-center text-sm font-semibold text-areia-50/80 hover:text-sol">← Voltar ao site</Link>
      </div>
    </div>
  )
}
