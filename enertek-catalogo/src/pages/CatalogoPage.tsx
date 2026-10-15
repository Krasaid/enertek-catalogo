import { Catalogo } from '../components/Catalogo'

/** /catalogo: el mismo catálogo de la landing, solo, con los filtros en la URL. */
export function CatalogoPage() {
  return (
    <>
      <h1 className="solo-lectores">Catálogo de productos</h1>
      <Catalogo />
    </>
  )
}
