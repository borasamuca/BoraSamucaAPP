import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Carregamento de dados com cache em memória por chave, estados de
 * carregamento/erro e recarga. Evita requisições repetidas ao navegar.
 */
const cache = new Map<string, unknown>()
const inflight = new Map<string, Promise<unknown>>()

export function invalidateQueries(prefix = '') {
  for (const k of [...cache.keys()]) if (k.startsWith(prefix)) cache.delete(k)
}

export function useQuery<T>(key: string | null, fn: () => Promise<T>) {
  const [data, setData] = useState<T | undefined>(() => (key ? (cache.get(key) as T | undefined) : undefined))
  const [error, setError] = useState<Error | null>(null)
  const [loading, setLoading] = useState(key ? !cache.has(key) : false)
  const fnRef = useRef(fn)
  fnRef.current = fn

  const run = useCallback(async (force = false) => {
    if (!key) return
    if (!force && cache.has(key)) {
      setData(cache.get(key) as T)
      setLoading(false)
      return
    }
    setLoading(true)
    setError(null)
    try {
      let p = inflight.get(key) as Promise<T> | undefined
      if (!p || force) {
        p = fnRef.current()
        inflight.set(key, p)
      }
      const v = await p
      cache.set(key, v)
      setData(v)
    } catch (e) {
      setError(e instanceof Error ? e : new Error('Erro inesperado.'))
    } finally {
      inflight.delete(key)
      setLoading(false)
    }
  }, [key])

  useEffect(() => {
    let alive = true
    if (key && cache.has(key)) {
      setData(cache.get(key) as T)
      setLoading(false)
    } else if (alive) {
      void run()
    }
    return () => { alive = false }
  }, [key, run])

  return { data, error, loading, reload: () => run(true) }
}
