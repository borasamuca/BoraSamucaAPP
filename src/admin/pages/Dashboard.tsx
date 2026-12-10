import { Link } from 'react-router-dom'
import { IconBulb, IconCompass, IconFilter, IconPlus, IconRoute } from '../../components/Icons'
import { ErrorState, Spinner } from '../../components/States'
import { useFresh } from '../useFresh'
import { api } from '../../services/api'

export default function Dashboard() {
  const { data, loading, error, reload } = useFresh(() => api.stats())
  if (loading) return <Spinner />
  if (error || !data) return <ErrorState error={error} onRetry={reload} />
  const tiles = [
    { label: 'Destinos', value: data.destinos, icon: IconCompass, to: '/admin/destinos' },
    { label: 'Rotas', value: data.rotas, icon: IconRoute, to: '/admin/rotas' },
    { label: 'Artigos', value: data.artigos, icon: IconBulb, to: '/admin/artigos' },
    { label: 'Categorias', value: data.categorias, icon: IconFilter, to: '/admin/categorias' },
  ]
  return (
    <div>
      <h1 className="text-2xl font-extrabold text-mata">Dashboard</h1>
      <p className="text-sm text-grafite/70">Visão geral do conteúdo do BoraSamuca.</p>
      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {tiles.map(({ label, value, icon: Icon, to }) => (
          <Link key={label} to={to} className="rounded-2xl bg-white/80 p-4 shadow-card transition hover:-translate-y-0.5">
            <Icon className="text-oliva" />
            <p className="mt-3 text-3xl font-extrabold text-mata">{value}</p>
            <p className="text-sm font-semibold text-grafite/70">{label}</p>
          </Link>
        ))}
      </div>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-mata p-4 text-areia-50 shadow-card">
          <p className="text-3xl font-extrabold text-sol">{data.publicados}</p><p className="text-sm">Conteúdos publicados</p>
        </div>
        <div className="rounded-2xl bg-white/80 p-4 shadow-card">
          <p className="text-3xl font-extrabold text-grafite/70">{data.rascunhos}</p><p className="text-sm">Em rascunho</p>
        </div>
      </div>
      <h2 className="mt-8 font-bold text-mata">Ações rápidas</h2>
      <div className="mt-3 flex flex-wrap gap-2">
        <Link to="/admin/destinos/novo" className="btn-primary"><IconPlus size={17} />Novo destino</Link>
        <Link to="/admin/rotas/novo" className="btn-primary"><IconPlus size={17} />Nova rota</Link>
        <Link to="/admin/artigos/novo" className="btn-primary"><IconPlus size={17} />Novo artigo</Link>
      </div>
    </div>
  )
}
