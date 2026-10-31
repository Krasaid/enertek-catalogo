import { Route, Routes } from 'react-router-dom'
import { Layout } from './layout/Layout'
import { LandingPage } from './pages/LandingPage'
import { CatalogoPage } from './pages/CatalogoPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { ProductoPage } from './pages/ProductoPage'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<LandingPage />} />
        <Route path="catalogo" element={<CatalogoPage />} />
        <Route path="producto/:id" element={<ProductoPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
