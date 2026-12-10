import { Route, Routes } from 'react-router-dom'
import { AdminAuthProvider, RequireAdmin } from './AdminAuth'
import { AdminLayout } from './AdminLayout'
import { ContentList } from './components/ContentList'
import ArtigoForm from './pages/ArtigoForm'
import CategoriasAdmin from './pages/CategoriasAdmin'
import ConfigAdmin from './pages/ConfigAdmin'
import Dashboard from './pages/Dashboard'
import DestinoForm from './pages/DestinoForm'
import HomeAdmin from './pages/HomeAdmin'
import Login from './pages/Login'
import RotaForm from './pages/RotaForm'

export default function AdminRoot() {
  return (
    <AdminAuthProvider>
      <Routes>
        <Route path="login" element={<Login />} />
        <Route element={<RequireAdmin><AdminLayout /></RequireAdmin>}>
          <Route index element={<Dashboard />} />
          <Route path="destinos" element={<ContentList table="destinos" />} />
          <Route path="destinos/:id" element={<DestinoForm />} />
          <Route path="rotas" element={<ContentList table="rotas" />} />
          <Route path="rotas/:id" element={<RotaForm />} />
          <Route path="artigos" element={<ContentList table="artigos" />} />
          <Route path="artigos/:id" element={<ArtigoForm />} />
          <Route path="categorias" element={<CategoriasAdmin />} />
          <Route path="inicio" element={<HomeAdmin />} />
          <Route path="configuracoes" element={<ConfigAdmin />} />
        </Route>
      </Routes>
    </AdminAuthProvider>
  )
}
