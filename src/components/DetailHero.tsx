import { useNavigate } from 'react-router-dom'
import type { Favorito } from '../hooks/useFavorites'
import type { Imagem } from '../types'
import { FavoriteButton, ShareButton } from './Actions'
import { IconArrowLeft } from './Icons'
import { Img } from './Img'

/** Imagem principal com botões de voltar, compartilhar e salvar sobrepostos. */
export function DetailHero({ image, seed, icon, label, fav, shareText, fallback = '/', whole }: {
  image: Imagem | null; seed: string; icon?: string; label: string; fav?: Omit<Favorito, 'salvoEm'>; shareText?: string; fallback?: string; whole?: boolean
}) {
  const navigate = useNavigate()
  const back = () => (window.history.state?.idx > 0 ? navigate(-1) : navigate(fallback))
  return (
    <div className="relative h-[46vh] max-h-[520px] min-h-[280px] w-full overflow-hidden md:mx-auto md:mt-6 md:h-[440px] md:max-w-6xl md:rounded-3xl">
      <Img image={image} seed={seed} icon={icon} label={label} eager whole={whole} />
      <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-grafite/50 to-transparent" />
      <div className="absolute inset-x-0 top-0 flex items-center justify-between p-3 md:p-4">
        <button onClick={back} aria-label="Voltar" className="grid h-10 w-10 place-items-center rounded-full bg-grafite/35 text-white backdrop-blur-md hover:bg-grafite/50"><IconArrowLeft size={20} /></button>
        <div className="flex gap-2">
          <ShareButton title={label} text={shareText} />
          {fav && <FavoriteButton fav={fav} />}
        </div>
      </div>
      {image?.credito && <span className="absolute bottom-8 right-3 rounded bg-grafite/50 px-2 py-0.5 text-[10px] text-white/90 md:bottom-3">Foto: {image.credito}</span>}
    </div>
  )
}
