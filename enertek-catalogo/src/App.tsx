import { useCatalogo } from './catalogo/CatalogoContext'
import { useCotizacion } from './cotizacion/CotizacionContext'
import { ProductCard } from './components/ProductCard'

export default function App() {
  const { productos, estado, reintentar } = useCatalogo()
  const { agregar, cambiarCantidad, cantidadDe, totalItems, abrirDrawer } = useCotizacion()

  if (estado === 'cargando') return <p className="contenedor">Cargando…</p>
  if (estado === 'error')
    return (
      <div className="contenedor">
        <p>No pudimos cargar el catálogo.</p>
        <button className="btn btn--oscuro" onClick={reintentar}>Reintentar</button>
      </div>
    )

  return (
    <main className="contenedor" style={{ paddingTop: 24, paddingBottom: 48 }}>
      <button type="button" className="btn btn--secundario" onClick={abrirDrawer} style={{ marginBottom: 16 }}>
        Cotización (<span className={totalItems > 0 ? 'contador contador--activo' : 'contador'}>{totalItems}</span>)
      </button>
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
    </main>
  )
}
