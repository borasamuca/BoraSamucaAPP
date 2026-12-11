import { useEffect, useState } from 'react'
import type { Imagem } from '../types'
import { IconArrowLeft, IconArrowRight, IconX } from './Icons'

/** Galeria com miniaturas e visualizador em tela cheia (teclado: ← → Esc). */
export function Gallery({ images, title }: { images: Imagem[]; title: string }) {
  const [open, setOpen] = useState<number | null>(null)
  useEffect(() => {
    if (open == null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(null)
      if (e.key === 'ArrowRight') setOpen((i) => (i! + 1) % images.length)
      if (e.key === 'ArrowLeft') setOpen((i) => (i! - 1 + images.length) % images.length)
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = '' }
  }, [open, images.length])

  if (!images.length) return null
  return (
    <>
      <ul className="no-scrollbar -mx-4 flex snap-x scroll-px-4 gap-2 overflow-x-auto px-4 md:mx-0 md:grid md:grid-cols-4 md:px-0">
        {images.map((img, i) => (
          <li key={img.url + i} className="w-[42vw] max-w-52 shrink-0 snap-start md:w-auto md:max-w-none">
            <button onClick={() => setOpen(i)} className="block aspect-[4/3] w-full overflow-hidden rounded-xl" aria-label={`Ampliar foto ${i + 1}: ${img.alt || title}`}>
              <img src={img.url} alt={img.alt || `${title}, foto ${i + 1}`} loading="lazy" decoding="async" className="h-full w-full object-cover transition hover:scale-105" />
            </button>
          </li>
        ))}
      </ul>
      {open != null && (
        <div role="dialog" aria-modal="true" aria-label={`Galeria de fotos: ${title}`} className="fixed inset-0 z-[3000] flex flex-col bg-grafite/95" onClick={() => setOpen(null)}>
          <div className="flex items-center justify-between p-3 text-areia-50">
            <span className="text-sm">{open + 1} / {images.length}</span>
            <button autoFocus onClick={() => setOpen(null)} aria-label="Fechar galeria" className="grid h-11 w-11 place-items-center rounded-full hover:bg-white/10"><IconX /></button>
          </div>
          <div className="relative flex flex-1 items-center justify-center px-2 pb-6" onClick={(e) => e.stopPropagation()}>
            <img src={images[open].url} alt={images[open].alt || title} className="max-h-[78vh] max-w-full rounded-lg object-contain" />
            {images.length > 1 && (
              <>
                <button onClick={() => setOpen((open - 1 + images.length) % images.length)} aria-label="Foto anterior" className="absolute left-2 grid h-11 w-11 place-items-center rounded-full bg-white/15 text-white hover:bg-white/25"><IconArrowLeft /></button>
                <button onClick={() => setOpen((open + 1) % images.length)} aria-label="Próxima foto" className="absolute right-2 grid h-11 w-11 place-items-center rounded-full bg-white/15 text-white hover:bg-white/25"><IconArrowRight /></button>
              </>
            )}
          </div>
          {(images[open].alt || images[open].credito) && (
            <p className="px-4 pb-6 text-center text-sm text-areia-50/80" onClick={(e) => e.stopPropagation()}>
              {images[open].alt}{images[open].credito && <span className="block text-xs opacity-70">Foto: {images[open].credito}</span>}
            </p>
          )}
        </div>
      )}
    </>
  )
}
