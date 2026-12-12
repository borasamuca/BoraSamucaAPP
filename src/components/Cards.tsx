import { Link } from 'react-router-dom'
import { formatKm, readingTime } from '../lib/utils'
import type { Artigo, Categoria, Destino, Rota } from '../types'
import { FavoriteButton } from './Actions'
import { IconArrowRight, IconChevronRight, IconClock, IconPin, IconRuler } from './Icons'
import { Img } from './Img'
import { DemoBadge } from './States'
import { useTilt } from '../hooks/useMotion'

const destFav = (d: Destino, cat?: Categoria) => ({
  tipo: 'destino' as const, id: d.id, slug: d.slug, nome: d.nome, subtitulo: `${d.cidade}, ${d.estado}`,
  imagem: d.imagem_principal?.url ?? null, icone: cat?.icone,
})
const rotaFav = (r: Rota) => ({
  tipo: 'rota' as const, id: r.id, slug: r.slug, nome: r.nome, subtitulo: `${r.origem} → ${r.destino}`, imagem: r.imagem?.url ?? null, icone: 'estrada',
})

/** Card de destaque com foto em tela cheia (Início). */
export function FeaturedCard({ d, cat, eager, compact }: { d: Destino; cat?: Categoria; eager?: boolean; compact?: boolean }) {
  const tilt = useTilt<HTMLAnchorElement>(compact ? 7 : 4)
  return (
    <Link ref={tilt} to={`/destinos/${d.slug}`} data-reveal={eager ? undefined : ''} className={'lift group relative block overflow-hidden rounded-2xl shadow-card ' + (compact ? 'aspect-[4/3] sm:aspect-[16/10] lg:aspect-auto lg:h-full' : 'aspect-[4/3] sm:aspect-[16/10]')}>
      <Img image={d.imagem_principal} seed={d.id} icon={cat?.icone} label={d.nome} eager={eager}
        className="absolute inset-0 transition duration-500 group-hover:scale-[1.03]" />
      <div className="absolute inset-0 bg-gradient-to-t from-grafite/85 via-grafite/15 to-transparent" />
      <span className="glare pointer-events-none absolute inset-0" aria-hidden />
      <div className="absolute left-3 top-3 flex gap-1.5 lg:right-16 lg:flex-wrap">
        {cat && <span className="rounded-full bg-areia-50/90 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-mata">{cat.nome}</span>}
        {d.demo && <DemoBadge />}
      </div>
      <FavoriteButton fav={destFav(d, cat)} className="absolute right-3 top-3" />
      <div className="absolute inset-x-0 bottom-0 flex items-end gap-3 p-4">
        <div className="min-w-0 flex-1 text-white">
          <IconPin size={20} className={'mb-1 text-sol ' + (compact ? 'lg:hidden' : '')} />
          <h3 className={'font-bold leading-tight ' + (compact ? 'text-xl lg:text-base' : 'text-xl')}>{d.nome}</h3>
          <p className="mt-0.5 text-xs font-medium text-white/85">{d.cidade} · {d.estado}</p>
          <p className={'mt-1.5 line-clamp-2 text-sm text-white/80 ' + (compact ? 'lg:hidden' : '')}>{d.resumo}</p>
        </div>
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-sol text-grafite transition duration-300 group-hover:translate-x-1 group-hover:scale-110" aria-hidden>
          <IconArrowRight size={20} />
        </span>
      </div>
    </Link>
  )
}

/** Card vertical de destino (Explorar, resultados, relacionados). */
export function DestinationCard({ d, cat, distanceKm }: { d: Destino; cat?: Categoria; distanceKm?: number }) {
  return (
    <article data-reveal className="card lift group flex flex-col">
      <Link to={`/destinos/${d.slug}`} className="relative block aspect-[16/10] overflow-hidden" tabIndex={-1} aria-hidden>
        <Img image={d.imagem_principal} seed={d.id} icon={cat?.icone} label={d.nome} className="transition duration-500 group-hover:scale-[1.04]" />
        {d.demo && <DemoBadge className="absolute left-3 top-3" />}
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2">
          {cat && <span className="tag">{cat.nome}</span>}
          {distanceKm != null && <span className="text-xs font-semibold text-oliva">{formatKm(distanceKm)} de você</span>}
        </div>
        <h3 className="mt-2 text-lg font-bold leading-snug text-mata">
          <Link to={`/destinos/${d.slug}`} className="hover:underline">{d.nome}</Link>
        </h3>
        <p className="mt-0.5 flex items-center gap-1 text-xs font-medium text-grafite/70"><IconPin size={14} className="text-sol-600" />{d.cidade}, {d.estado}</p>
        <p className="mt-2 line-clamp-2 flex-1 text-sm text-grafite/80">{d.resumo}</p>
        <div className="mt-4 flex items-center gap-2">
          <Link to={`/destinos/${d.slug}`} className="btn-primary flex-1">Ver destino <IconArrowRight size={16} /></Link>
          <FavoriteButton fav={destFav(d, cat)} variant="icon" className="border border-areia-300" />
        </div>
      </div>
    </article>
  )
}

export function RouteMeta({ r, compact }: { r: Rota; compact?: boolean }) {
  return (
    <div className={'flex flex-wrap gap-x-3 gap-y-1 text-xs font-semibold text-oliva ' + (compact ? '' : 'mt-2')}>
      <span className="inline-flex items-center gap-1"><IconRuler size={14} />{r.distancia_km != null ? formatKm(r.distancia_km) : 'Distância a confirmar'}</span>
      {r.duracao_estimada && <span className="inline-flex items-center gap-1"><IconClock size={14} />{r.duracao_estimada}</span>}
      {r.tipo_de_percurso && <span className="capitalize">{r.tipo_de_percurso}</span>}
    </div>
  )
}

export function RouteCard({ r, wide }: { r: Rota; wide?: boolean }) {
  return (
    <article data-reveal className={'card lift group relative flex flex-col ' + (wide ? 'w-[82vw] max-w-sm shrink-0 snap-start sm:w-auto sm:max-w-none' : '')}>
      <Link to={`/rotas/${r.slug}`} className="relative block aspect-[16/9] overflow-hidden" tabIndex={-1} aria-hidden>
        <Img image={r.imagem} seed={r.id} icon="estrada" label={r.nome} className="transition duration-500 group-hover:scale-[1.04]" />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-grafite/80 to-transparent px-4 pb-3 pt-10 text-white">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-sol">{r.estado}{r.experiencia ? ` · ${r.experiencia}` : ''}</p>
        </div>
        {r.demo && <DemoBadge className="absolute left-3 top-3" />}
      </Link>
      <FavoriteButton fav={rotaFav(r)} className="absolute right-3 top-3" />
      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-lg font-bold leading-snug text-mata"><Link to={`/rotas/${r.slug}`} className="hover:underline">{r.nome}</Link></h3>
        <p className="mt-1 text-sm font-medium text-grafite/80">
          {r.origem} <span className="text-sol-600" aria-label="até">→</span> {r.destino}
        </p>
        <RouteMeta r={r} />
        <div className="trail mt-4 opacity-60" aria-hidden />
      </div>
    </article>
  )
}

/** Card de artigo em lista (imagem à esquerda), como na tela de Dicas. */
export function ArticleRow({ a, cat }: { a: Artigo; cat?: Categoria }) {
  return (
    <Link to={`/dicas/${a.slug}`} data-reveal className="card lift group flex items-stretch gap-0">
      <div className="relative w-28 shrink-0 overflow-hidden sm:w-40">
        <Img image={a.imagem_de_capa} seed={a.id} icon={cat?.icone} label={a.titulo} className="transition duration-500 group-hover:scale-105" />
      </div>
      <div className="flex min-w-0 flex-1 items-center gap-2 p-3.5 sm:p-4">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            {cat && <span className="tag">{cat.nome}</span>}
            {a.demo && <DemoBadge />}
          </div>
          <h3 className="mt-1.5 line-clamp-2 font-bold leading-snug text-mata">{a.titulo}</h3>
          <p className="mt-1 hidden line-clamp-2 text-sm text-grafite/75 sm:block">{a.resumo}</p>
          <p className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-oliva"><IconClock size={13} />{readingTime(a.conteudo)} min de leitura</p>
        </div>
        <IconChevronRight size={18} className="shrink-0 text-oliva transition group-hover:translate-x-1" />
      </div>
    </Link>
  )
}

/** Card de dica com título sobre a imagem, no mesmo tamanho dos destaques menores do Início. */
export function ArticleOverlayCard({ a, cat }: { a: Artigo; cat?: Categoria }) {
  const tilt = useTilt<HTMLAnchorElement>(7)
  return (
    <Link ref={tilt} to={`/dicas/${a.slug}`} data-reveal className="lift group relative block aspect-[4/3] overflow-hidden rounded-2xl shadow-card sm:aspect-[16/10]">
      <Img image={a.imagem_de_capa} seed={a.id} icon={cat?.icone} label={a.titulo} className="absolute inset-0 transition duration-500 group-hover:scale-[1.03]" />
      <div className="absolute inset-0 bg-gradient-to-t from-grafite/85 via-grafite/15 to-transparent" />
      <span className="glare pointer-events-none absolute inset-0" aria-hidden />
      {a.demo && <DemoBadge className="absolute left-3 top-3" />}
      <div className="absolute inset-x-0 bottom-0 flex items-end gap-3 p-4">
        <div className="min-w-0 flex-1 text-white">
          {cat && <p className="text-[11px] font-bold uppercase tracking-wider text-sol">{cat.nome}</p>}
          <h3 className="mt-1 line-clamp-2 text-xl font-bold leading-tight lg:text-base">{a.titulo}</h3>
        </div>
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-sol text-grafite transition duration-300 group-hover:translate-x-1 group-hover:scale-110" aria-hidden><IconArrowRight size={20} /></span>
      </div>
    </Link>
  )
}
