import { useEffect, useState } from 'react'

type Msg = { id: number; text: string }
let push: ((t: string) => void) | null = null

export function toast(text: string) {
  push?.(text)
}

export function Toaster() {
  const [msgs, setMsgs] = useState<Msg[]>([])
  useEffect(() => {
    push = (text) => {
      const id = Date.now() + Math.random()
      setMsgs((m) => [...m.slice(-2), { id, text }])
      setTimeout(() => setMsgs((m) => m.filter((x) => x.id !== id)), 2800)
    }
    return () => { push = null }
  }, [])
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-24 z-[2000] flex flex-col items-center gap-2 px-4 md:bottom-6">
      {msgs.map((m) => (
        <div key={m.id} className="anim-toast rounded-full bg-grafite px-5 py-2.5 text-sm font-semibold text-areia-50 shadow-lg">{m.text}</div>
      ))}
    </div>
  )
}
