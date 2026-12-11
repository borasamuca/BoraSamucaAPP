import { Link } from 'react-router-dom'
import { CoverArt } from '../components/CoverArt'
import { IconInfo, IconTrash } from '../components/Icons'
import { PageHeader } from '../components/Section'
import { Seo } from '../components/Seo'
import { EmptyState } from '../components/States'
import { useFavorites, type Favorito } from '../hooks/useFavorites'

export default function Favorites() {
  const { favs, remove, clear } = useFavorites()
  const destinos = favs.filter((f) => f.tipo === 'destino')
  const rotas = favs.filter((f) => f.tipo === 'rota')
  return (
    <>
      <Seo title="Meus favoritos" noindex />
      <PageHeader title="Favoritos" subtitle="Destinos e rotas que você salvou." narrow />
      <div className="container-page mt-5 max-w-3xl">
        <p className="flex gap-2 rounded-2xl bg-oliva-100 p-4 text-sm text-grafite/85">
          <IconInfo size={18} className="mt-0.5 shrink-0 text-mata" />
          Seus favoritos ficam salvos somente neste aparelho e neste navegador. Eles não são sincronizados com outros dispositivos e podem ser apagados se você limpar os dados do navegador.
        </p>
        {favs.length === 0 ? (
          <div className="mt-6"><EmptyState title="Nenhum favorito ainda" text="Toque no coração em um destino ou rota para salvar aqui." action={{ to: '/explorar', label: 'Explorar destinos' }} /></div>
        ) : (
          <>
            <Group title="Destinos" items={destinos} onRemove={remove} />
            <Group title="Rotas" items={rotas} onRemove={remove} />
            <button onClick={() => { if (confirm('Remover todos os favoritos deste aparelho?')) clear() }} className="mt-8 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-red-700 hover:underline">
              <IconTrash size={16} /> Remover todos
            </button>
          </>
        )}
      </div>
    </>
  )
}

function Group({ title, items, onRemove }: { title: string; items: Favorito[]; onRemove: (t: Favorito['tipo'], id: string) => void }) {
  if (!items.length) return null
  return (
    <section className="mt-7" aria-label={title}>
      <h2 className="section-title mb-3">{title} <span className="text-base font-semibold text-oliva">({items.length})</span></h2>
      <ul className="space-y-3">
        {items.map((f) => (
          <li key={f.id} className="card flex items-center">
            <Link to={`/${f.tipo === 'destino' ? 'destinos' : 'rotas'}/${f.slug}`} className="flex min-w-0 flex-1 items-center gap-3">
              <div className="h-20 w-24 shrink-0 overflow-hidden">
                {f.imagem ? <img src={f.imagem} alt="" loading="lazy" className="h-full w-full object-cover" /> : <CoverArt seed={f.id} icon={f.icone} />}
              </div>
              <div className="min-w-0 py-2">
                <p className="truncate font-bold text-mata">{f.nome}</p>
                <p className="truncate text-xs text-grafite/65">{f.subtitulo}</p>
              </div>
            </Link>
            <button onClick={() => onRemove(f.tipo, f.id)} aria-label={`Remover ${f.nome} dos favoritos`} className="mr-2 grid h-11 w-11 shrink-0 place-items-center rounded-full text-grafite/50 hover:bg-red-50 hover:text-red-700">
              <IconTrash size={18} />
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
