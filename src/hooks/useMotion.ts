import { useEffect, useRef, type RefObject } from 'react'
import { useLocation } from 'react-router-dom'

/** Quem pediu ao sistema "reduzir movimento" não vê animações. */
export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/**
 * Faz os elementos marcados com `data-reveal` surgirem suavemente quando entram na tela.
 * Observa a página inteira (inclusive o que carrega depois), sem biblioteca extra.
 */
export function useScrollReveal(rootRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = rootRef.current
    if (!root || !('IntersectionObserver' in window) || prefersReducedMotion()) return
    const html = document.documentElement
    html.classList.add('js-reveal')
    const seen = new WeakSet<Element>()

    const io = new IntersectionObserver((entries) => {
      let i = 0
      for (const e of entries) {
        if (!e.isIntersecting) continue
        const el = e.target as HTMLElement
        // Os que aparecem juntos entram em sequência, um pouquinho depois do outro
        el.style.setProperty('--reveal-delay', `${Math.min(i++, 5) * 70}ms`)
        el.setAttribute('data-revealed', '')
        io.unobserve(el)
      }
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.1 })

    const scan = () => {
      root.querySelectorAll('[data-reveal]:not([data-revealed])').forEach((el) => {
        if (seen.has(el)) return
        seen.add(el)
        io.observe(el)
      })
    }
    scan()
    const mo = new MutationObserver(scan)
    mo.observe(root, { childList: true, subtree: true })
    return () => { io.disconnect(); mo.disconnect(); html.classList.remove('js-reveal') }
  }, [rootRef])
}

/** Transição suave ao trocar de página (só esmaece; não na primeira abertura do site). */
export function usePageTransition(ref: RefObject<HTMLElement | null>) {
  const { pathname } = useLocation()
  const first = useRef(true)
  useEffect(() => {
    if (first.current) { first.current = false; return }
    if (prefersReducedMotion()) return
    ref.current?.animate?.([{ opacity: 0 }, { opacity: 1 }], { duration: 280, easing: 'ease-out' })
  }, [pathname, ref])
}
