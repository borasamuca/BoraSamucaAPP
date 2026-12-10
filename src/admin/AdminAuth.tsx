import { createContext, useContext, useEffect, useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { Spinner } from '../components/States'
import { supabase } from '../lib/supabase'
import { api } from '../services/api'
import type { AdminSession } from '../services/types'

interface Ctx { session: AdminSession | null; loading: boolean; signIn: (e: string, p: string) => Promise<void>; signOut: () => Promise<void> }
const AuthCtx = createContext<Ctx | null>(null)

export function AdminAuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<AdminSession | null>(null)
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    api.getSession().then(setSession).catch(() => setSession(null)).finally(() => setLoading(false))
    const sub = supabase?.auth.onAuthStateChange((evt) => {
      if (evt === 'SIGNED_OUT') setSession(null)
    })
    return () => sub?.data.subscription.unsubscribe()
  }, [])
  return (
    <AuthCtx.Provider value={{
      session, loading,
      signIn: async (e, p) => setSession(await api.signIn(e, p)),
      signOut: async () => { await api.signOut(); setSession(null) },
    }}>
      {children}
    </AuthCtx.Provider>
  )
}

export function useAdminAuth() {
  const c = useContext(AuthCtx)
  if (!c) throw new Error('useAdminAuth fora do provider')
  return c
}

export function RequireAdmin({ children }: { children: React.ReactNode }) {
  const { session, loading } = useAdminAuth()
  const loc = useLocation()
  if (loading) return <Spinner label="Verificando acesso…" />
  if (!session?.isAdmin) return <Navigate to="/admin/login" replace state={{ from: loc.pathname }} />
  return <>{children}</>
}
