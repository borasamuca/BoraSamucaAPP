import { useState } from 'react'
import { useFavorites, type Favorito } from '../hooks/useFavorites'
import { cn } from '../lib/utils'
import { IconHeart, IconShare } from './Icons'
import { toast } from './Toast'

export function FavoriteButton({ fav, variant = 'overlay', className }: { fav: Omit<Favorito, 'salvoEm'>; variant?: 'overlay' | 'tile' | 'icon'; className?: string }) {
  const { isFav, toggle } = useFavorites()
  const active = isFav(fav.tipo, fav.id)
  const [pop, setPop] = useState(0) // a cada "salvar", o coração dá um pulinho
  const onClick = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    const added = toggle(fav)
    if (added) setPop((n) => n + 1)
    toast(added ? 'Salvo nos favoritos deste aparelho' : 'Removido dos favoritos')
  }
  const label = active ? `Remover ${fav.nome} dos favoritos` : `Salvar ${fav.nome} nos favoritos`
  if (variant === 'tile') {
    return (
      <button onClick={onClick} aria-pressed={active} aria-label={label} className={cn('action-tile', className)}>
        <span key={pop} className={pop ? 'anim-pop' : ''}><IconHeart className={active ? 'fill-sol text-sol-600' : ''} /></span>
        <span>{active ? 'Salvo' : 'Salvar'}</span>
      </button>
    )
  }
  return (
    <button onClick={onClick} aria-pressed={active} aria-label={label}
      className={cn('grid h-10 w-10 place-items-center rounded-full transition active:scale-90',
        variant === 'overlay' ? 'bg-grafite/35 text-white backdrop-blur-md hover:bg-grafite/50' : 'text-mata hover:bg-mata/10', className)}>
      <span key={pop} className={'relative grid place-items-center ' + (pop ? 'anim-pop' : '')}>
        <IconHeart size={20} className={active ? 'fill-sol text-sol' : ''} />
        {pop > 0 && [0, 60, 120, 180, 240, 300].map((a) => <i key={a} className="burst" style={{ '--a': `${a}deg` } as React.CSSProperties} aria-hidden />)}
      </span>
    </button>
  )
}

export async function shareLink(title: string, text?: string) {
  const url = window.location.href
  try {
    if (navigator.share) {
      await navigator.share({ title, text, url })
      return
    }
    await navigator.clipboard.writeText(url)
    toast('Link copiado!')
  } catch (e) {
    if ((e as DOMException)?.name === 'AbortError') return
    toast('Não foi possível compartilhar. Copie o endereço da barra do navegador.')
  }
}

export function ShareButton({ title, text, variant = 'overlay', className }: { title: string; text?: string; variant?: 'overlay' | 'tile' | 'icon'; className?: string }) {
  const [busy, setBusy] = useState(false)
  const onClick = async () => {
    setBusy(true)
    await shareLink(title, text)
    setBusy(false)
  }
  if (variant === 'tile') {
    return (
      <button onClick={onClick} disabled={busy} className={cn('action-tile', className)}>
        <IconShare /><span>Compartilhar</span>
      </button>
    )
  }
  return (
    <button onClick={onClick} disabled={busy} aria-label="Compartilhar link"
      className={cn('grid h-10 w-10 place-items-center rounded-full transition',
        variant === 'overlay' ? 'bg-grafite/35 text-white backdrop-blur-md hover:bg-grafite/50' : 'text-mata hover:bg-mata/10', className)}>
      <IconShare size={20} />
    </button>
  )
}
