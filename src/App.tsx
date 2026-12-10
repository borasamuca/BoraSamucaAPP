import { lazy, Suspense } from 'react'
import { createBrowserRouter, createMemoryRouter, RouterProvider } from 'react-router-dom'
import { isPreviewBuild } from './lib/config'
import { Layout } from './components/Layout'
import { Spinner } from './components/States'
import Home from './pages/Home'

// Páginas carregadas sob demanda (code splitting)
const Explore = lazy(() => import('./pages/Explore'))
const MapPage = lazy(() => import('./pages/MapPage'))
const DestinationDetail = lazy(() => import('./pages/DestinationDetail'))
const RoutesList = lazy(() => import('./pages/RoutesList'))
const RouteDetail = lazy(() => import('./pages/RouteDetail'))
const Tips = lazy(() => import('./pages/Tips'))
const ArticleDetail = lazy(() => import('./pages/ArticleDetail'))
const More = lazy(() => import('./pages/More'))
const Favorites = lazy(() => import('./pages/Favorites'))
const SearchResults = lazy(() => import('./pages/SearchResults'))
const Static = {
  About: lazy(() => import('./pages/StaticPages').then((m) => ({ default: m.About }))),
  Privacy: lazy(() => import('./pages/StaticPages').then((m) => ({ default: () => <m.LegalPage kind="privacidade" /> }))),
  Terms: lazy(() => import('./pages/StaticPages').then((m) => ({ default: () => <m.LegalPage kind="termos" /> }))),
  NotFound: lazy(() => import('./pages/StaticPages').then((m) => ({ default: m.NotFound }))),
}

// Painel administrativo (bundle separado, não carregado pelos visitantes)
const AdminRoot = lazy(() => import('./admin/AdminRoot'))

const S = ({ children }: { children: React.ReactNode }) => <Suspense fallback={<Spinner />}>{children}</Suspense>

const routes = [
  {
    element: <Layout />,
    errorElement: <RouteError />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/explorar', element: <S><Explore /></S> },
      { path: '/mapa', element: <S><MapPage /></S> },
      { path: '/destinos/:slug', element: <S><DestinationDetail /></S> },
      { path: '/rotas', element: <S><RoutesList /></S> },
      { path: '/rotas/:slug', element: <S><RouteDetail /></S> },
      { path: '/dicas', element: <S><Tips /></S> },
      { path: '/dicas/:slug', element: <S><ArticleDetail /></S> },
      { path: '/mais', element: <S><More /></S> },
      { path: '/favoritos', element: <S><Favorites /></S> },
      { path: '/busca', element: <S><SearchResults /></S> },
      { path: '/sobre', element: <S><Static.About /></S> },
      { path: '/privacidade', element: <S><Static.Privacy /></S> },
      { path: '/termos', element: <S><Static.Terms /></S> },
      { path: '*', element: <S><Static.NotFound /></S> },
    ],
  },
  { path: '/admin/*', element: <S><AdminRoot /></S>, errorElement: <RouteError /> },
]

const router = isPreviewBuild ? createMemoryRouter(routes) : createBrowserRouter(routes)

function RouteError() {
  return (
    <div className="grid min-h-dvh place-items-center bg-areia p-6 text-center">
      <div>
        <p className="brush text-3xl text-mata">Eita, algo saiu da estrada.</p>
        <p className="mt-2 text-sm text-grafite/70">Ocorreu um erro inesperado. Recarregue a página para tentar de novo.</p>
        <button onClick={() => location.reload()} className="btn-primary mt-5">Recarregar</button>
      </div>
    </div>
  )
}

export default function App() {
  return <RouterProvider router={router} />
}

