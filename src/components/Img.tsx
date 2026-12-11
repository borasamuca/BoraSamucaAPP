import { useState } from 'react'
import type { Imagem } from '../types'
import { CoverArt } from './CoverArt'

/** Imagem com lazy loading, decodificação assíncrona e capa ilustrada como reserva. */
export function Img({ image, seed, icon, label, className = '', eager = false, sizes, whole = false }: {
  image: Imagem | null | undefined; seed: string; icon?: string; label: string; className?: string; eager?: boolean; sizes?: string
  /** Mostra a imagem inteira, sem cortar (ex.: posts do Instagram), com a própria imagem desfocada preenchendo as sobras. */
  whole?: boolean
}) {
  const [failed, setFailed] = useState(false)
  if (!image?.url || failed) return <CoverArt seed={seed} icon={icon} label={label} className={className} />
  if (whole) {
    return (
      <div className={'relative h-full w-full overflow-hidden bg-mata-900 ' + className}>
        <img src={image.url} alt="" aria-hidden loading={eager ? 'eager' : 'lazy'} decoding="async"
          className="absolute inset-0 h-full w-full scale-110 object-cover opacity-70 blur-2xl" />
        <img src={image.url} alt={image.alt || label} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : 'auto'}
          decoding="async" sizes={sizes} onError={() => setFailed(true)} className="relative h-full w-full object-contain" />
      </div>
    )
  }
  return (
    <img
      src={image.url}
      alt={image.alt || label}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : 'auto'}
      decoding="async"
      sizes={sizes}
      onError={() => setFailed(true)}
      className={'h-full w-full object-cover ' + className}
    />
  )
}
