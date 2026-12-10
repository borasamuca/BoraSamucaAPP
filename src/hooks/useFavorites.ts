import { useSyncExternalStore } from 'react'
import { KEYS, readJSON, writeJSON } from '../lib/storage'

/**
 * Favoritos guardados SOMENTE neste aparelho (localStorage).
 * Não há conta nem sincronização entre dispositivos.
 */
export interface Favorito {
  tipo: 'destino' | 'rota'
  id: string
  slug: string
  nome: string
  subtitulo: string
  imagem: string | null
  icone?: string
  salvoEm: string
}

const listeners = new Set<() => void>()
let snapshot: Favorito[] = readJSON<Favorito[]>(KEYS.favorites, [])

function emit() {
  for (const l of listeners) l()
}
function set(next: Favorito[]) {
  snapshot = next
  writeJSON(KEYS.favorites, next)
  emit()
}
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === KEYS.favorites) {
      snapshot = readJSON<Favorito[]>(KEYS.favorites, [])
      emit()
    }
  })
}

export function useFavorites() {
  const favs = useSyncExternalStore(
    (cb) => { listeners.add(cb); return () => listeners.delete(cb) },
    () => snapshot,
  )
  return {
    favs,
    isFav: (tipo: Favorito['tipo'], id: string) => favs.some((f) => f.tipo === tipo && f.id === id),
    toggle: (f: Omit<Favorito, 'salvoEm'>) => {
      const exists = snapshot.some((x) => x.tipo === f.tipo && x.id === f.id)
      set(exists ? snapshot.filter((x) => !(x.tipo === f.tipo && x.id === f.id)) : [{ ...f, salvoEm: new Date().toISOString() }, ...snapshot])
      return !exists
    },
    remove: (tipo: Favorito['tipo'], id: string) => set(snapshot.filter((x) => !(x.tipo === tipo && x.id === id))),
    clear: () => set([]),
  }
}
