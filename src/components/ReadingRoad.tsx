import { useRef } from 'react'
import { prefersReducedMotion, useOnScroll } from '../hooks/useMotion'

/**
 * Estradinha no topo das páginas de destino, rota e dica: um carrinho anda por ela
 * conforme a pessoa rola a página, mostrando quanto falta para chegar ao fim.
 */
export function ReadingRoad() {
  const ref = useRef<HTMLDivElement>(null)
  useOnScroll(() => {
    const el = ref.current
    if (!el) return
    const max = document.documentElement.scrollHeight - window.innerHeight
    const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
    el.style.setProperty('--p', String(p))
    el.dataset.on = p > 0.01 ? '1' : '0'
    el.dataset.still = prefersReducedMotion() ? '1' : '0'
  })
  return (
    <div ref={ref} aria-hidden className="reading-road pointer-events-none fixed inset-x-0 top-0 z-[1001] h-1.5 md:top-[72px]" data-on="0">
      <div className="absolute inset-0 bg-mata/20" />
      <div className="road-fill absolute inset-y-0 left-0 bg-sol" />
      <svg viewBox="0 0 34 18" className="road-car absolute">
        <path d="M3 12.5V9.8c0-.7.5-1.3 1.2-1.4l4.3-.8 3.6-3.4c.4-.4.9-.6 1.5-.6h7.6c.6 0 1.2.3 1.6.8l3 3.6 3.3.7c.8.2 1.4.9 1.4 1.7v2.1c0 .6-.4 1-1 1H4c-.6 0-1-.4-1-1z" fill="#F4B000" stroke="#1E3A2E" strokeWidth=".8" />
        <path d="M13.3 5.3h3.6v3h-6.5zM18.6 5.3h3.1l2.4 3h-5.5z" fill="#1E3A2E" /><path d="M30.5 9.2h1.6" stroke="#FFF6D6" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="9.5" cy="13.6" r="2.7" fill="#1F1F1F" /><circle cx="9.5" cy="13.6" r="1.1" fill="#E8DFC8" />
        <circle cx="25" cy="13.6" r="2.7" fill="#1F1F1F" /><circle cx="25" cy="13.6" r="1.1" fill="#E8DFC8" />
      </svg>
    </div>
  )
}
