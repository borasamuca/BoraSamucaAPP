/** Acesso seguro ao localStorage (modo privado, cota cheia etc.). */
export function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

export function writeJSON(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

export const KEYS = {
  favorites: 'bs:favoritos:v1',
  recent: 'bs:buscas-recentes:v1',
  demoDb: 'bs:demo-db:v1',
  demoSession: 'bs:demo-admin-session',
}
