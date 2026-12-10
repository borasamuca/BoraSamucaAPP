import { useState } from 'react'
import type { Imagem } from '../types'
import { CoverArt } from './CoverArt'

/** Imagem com lazy loading, decodificação assíncrona e capa ilustrada como reserva. */
export function Img({ image, seed, icon, label, className = '', eager = false, sizes }: {
  image: Imagem | null | undefined; seed: string; icon?: string; label: string; className?: string; eager?: boolean; sizes?: string
}) {
  const [failed, setFailed] = useState(false)
  if (!image?.url || failed) return <CoverArt seed={seed} icon={icon} label={label} className={className} />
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
