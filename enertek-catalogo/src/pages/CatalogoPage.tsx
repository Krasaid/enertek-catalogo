import { Link } from 'react-router-dom'
import { categoriaPorSlug } from '../catalogo/derivados'
import { useFiltrosCatalogo } from '../hooks/useFiltrosCatalogo'
import { Catalogo } from '../components/Catalogo'
import { DetalleDesdeUrl } from '../components/DetalleDesdeUrl'

/** /catalogo: catálogo completo con categorías, filtros y búsqueda (todo en la URL). */
export function CatalogoPage() {
  const { filtros } = useFiltrosCatalogo()
  const categoria = filtros.categorias.length === 1 ? categoriaPorSlug(filtros.categorias[0]) : undefined
  const titulo = categoria?.nombre ?? 'Catálogo'
  return (
    <>
      <nav className="migas" aria-label="Ruta de navegación"><Link to="/">Inicio</Link><span>/</span><span aria-current="page">{titulo}</span></nav>
      <h1 className="seccion__titulo pagina__titulo">{titulo}</h1>
      <section id="catalogo" aria-label="Catálogo de productos">
        <Catalogo />
      </section>
      <DetalleDesdeUrl />
    </>
  )
}
