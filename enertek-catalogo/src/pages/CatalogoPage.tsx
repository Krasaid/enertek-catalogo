import { CategoriasBarra } from '../components/CategoriasBarra'
import { Catalogo } from '../components/Catalogo'

/** /catalogo: el mismo catálogo de la landing, sin portada, con los filtros en la URL. */
export function CatalogoPage() {
  return (
    <>
      <h1 className="solo-lectores">Catálogo de productos</h1>
      <CategoriasBarra />
      <section id="catalogo" aria-label="Catálogo de productos">
        <Catalogo />
      </section>
    </>
  )
}
