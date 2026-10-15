import { useCatalogo } from '../catalogo/CatalogoContext'
import { useCotizacion } from '../cotizacion/CotizacionContext'
import { ProductCard } from '../components/ProductCard'

// Versión provisional: se reemplaza en B2
export function CatalogoPage() {
  const { productos, estado, reintentar } = useCatalogo()
  const { agregar, cambiarCantidad, cantidadDe } = useCotizacion()

  if (estado === 'cargando') return <p>Cargando…</p>
  if (estado === 'error')
    return (
      <div>
        <p>No pudimos cargar el catálogo.</p>
        <button className="btn btn--oscuro" onClick={reintentar}>Reintentar</button>
      </div>
    )

  return (
    <div className="grilla">
      {productos.map((p) => (
        <ProductCard
          key={p.id}
          producto={p}
          cantidad={cantidadDe(p.id)}
          onAgregar={agregar}
          onCambiar={cambiarCantidad}
          onAbrir={(id) => console.log('abrir detalle', id)}
        />
      ))}
    </div>
  )
}
