import { useEffect, useRef, useState, type RefObject } from 'react'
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

/** Chama `fn` a cada rolagem, no máximo uma vez por quadro (leve no celular). */
export function useOnScroll(fn: () => void, enabled = true) {
  const saved = useRef(fn)
  saved.current = fn
  useEffect(() => {
    if (!enabled) return
    let raf = 0
    const tick = () => { raf = 0; saved.current() }
    const on = () => { if (!raf) raf = requestAnimationFrame(tick) }
    on()
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', on); window.removeEventListener('resize', on) }
  }, [enabled])
}

/** Inclinação 3D com reflexo de luz que segue o mouse (só em computador, com mouse). */
export function useTilt<T extends HTMLElement>(max = 6) {
  const ref = useRef<T>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || prefersReducedMotion() || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    let raf = 0
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      const x = (e.clientX - r.left) / r.width
      const y = (e.clientY - r.top) / r.height
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        el.style.transition = 'transform .12s ease-out, translate .3s ease-out, scale .3s ease-out, box-shadow .3s ease-out'
        el.style.transform = `perspective(900px) rotateX(${(0.5 - y) * max}deg) rotateY(${(x - 0.5) * max}deg)`
        el.style.setProperty('--gx', `${x * 100}%`)
        el.style.setProperty('--gy', `${y * 100}%`)
      })
    }
    const leave = () => {
      cancelAnimationFrame(raf)
      el.style.transition = 'transform .5s cubic-bezier(.2,.7,.2,1), translate .3s ease-out, scale .3s ease-out, box-shadow .3s ease-out'
      el.style.transform = ''
    }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    return () => { cancelAnimationFrame(raf); el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave) }
  }, [max])
  return ref
}

/** Texto que "se digita" sozinho, trocando de exemplo de tempos em tempos. */
export function useTypewriter(words: string[], enabled = true) {
  const [text, setText] = useState('')
  useEffect(() => {
    if (!enabled || !words.length || prefersReducedMotion()) { setText(words[0] ?? ''); return }
    let w = 0, i = 0, del = false, t: ReturnType<typeof setTimeout>
    const step = () => {
      const word = words[w]
      i += del ? -1 : 1
      setText(word.slice(0, i))
      let wait = del ? 35 : 75
      if (!del && i === word.length) { del = true; wait = 1800 }
      else if (del && i === 0) { del = false; w = (w + 1) % words.length; wait = 350 }
      t = setTimeout(step, wait)
    }
    t = setTimeout(step, 900)
    return () => clearTimeout(t)
  }, [words, enabled])
  return text
}
