import { useCallback, useEffect, useState } from 'react'

/** Carregamento sem cache (o painel sempre mostra o estado atual do banco). */
export function useFresh<T>(fn: () => Promise<T>, deps: unknown[] = []) {
  const [data, setData] = useState<T>()
  const [error, setError] = useState<Error | null>(null)
  const [loading, setLoading] = useState(true)
  const run = useCallback(async () => {
    setLoading(true)
    setError(null)
    try { setData(await fn()) } catch (e) { setError(e as Error) } finally { setLoading(false) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
  useEffect(() => { void run() }, [run])
  return { data, setData, error, loading, reload: run }
}
