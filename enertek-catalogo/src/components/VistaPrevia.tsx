import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useCatalogo } from '../catalogo/CatalogoContext'
import { productosParaPrevia } from '../catalogo/derivados'
import { useCotizacion } from '../cotizacion/CotizacionContext'
import { ProductCard } from './ProductCard'
import { TarjetaEsqueleto } from './TarjetaEsqueleto'

/** Landing: hasta 8 productos (destacados primero) y el acceso al catálogo completo. */
export function VistaPrevia() {
  const { productos, estado, reintentar } = useCatalogo()
  const { agregar, cambiarCantidad, cantidadDe } = useCotizacion()
  const previa = useMemo(() => productosParaPrevia(productos), [productos])

  return (
    <section id="productos" className="vista-previa" aria-labelledby="titulo-previa" aria-busy={estado === 'cargando'}>
      <div className="vista-previa__cabecera"><h2 id="titulo-previa" className="seccion__titulo">Productos destacados</h2><Link to="/catalogo">Ver los {productos.length} productos</Link></div>

      {estado === 'cargando' && (
        <div className="grilla" aria-label="Cargando productos">
          {Array.from({ length: 4 }, (_, i) => (
            <TarjetaEsqueleto key={i} />
          ))}
        </div>
      )}

      {estado === 'error' && (
        <div className="catalogo__vacio" role="alert">
          <p>No pudimos cargar los productos. Revisa tu conexión e inténtalo de nuevo.</p>
          <button type="button" className="btn btn--oscuro" onClick={reintentar}>Reintentar</button>
        </div>
      )}

      {estado === 'listo' && previa.length > 0 && (
        <div className="grilla">
          {previa.map((p) => (
            <ProductCard
              key={p.id}
              producto={p}
              cantidad={cantidadDe(p.id)}
              onAgregar={agregar}
              onCambiar={cambiarCantidad}
            />
          ))}
        </div>
      )}

    </section>
  )
}
