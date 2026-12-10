import { useState } from 'react'
import { KEYS, readJSON, writeJSON } from '../lib/storage'

const MAX = 8

export function useRecentSearches() {
  const [items, setItems] = useState<string[]>(() => readJSON<string[]>(KEYS.recent, []))
  const save = (next: string[]) => {
    setItems(next)
    writeJSON(KEYS.recent, next)
  }
  return {
    items,
    add: (q: string) => {
      const t = q.trim()
      if (t.length < 2) return
      const cur = readJSON<string[]>(KEYS.recent, [])
      save([t, ...cur.filter((x) => x.toLowerCase() !== t.toLowerCase())].slice(0, MAX))
    },
    remove: (q: string) => save(items.filter((x) => x !== q)),
    clear: () => save([]),
  }
}
