import { useState } from 'react'
import { useCatalogo, type Producto } from './catalogo/CatalogoContext'
import { ProductCard } from './components/ProductCard'

export default function App() {
  const { productos, estado, reintentar } = useCatalogo()
  const [cant, setCant] = useState<Record<string, number>>({})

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
      <div className="grilla">
        {productos.map((p) => (
          <ProductCard
            key={p.id}
            producto={p}
            cantidad={cant[p.id] ?? 0}
            onAgregar={(x: Producto) => setCant((c) => ({ ...c, [x.id]: 1 }))}
            onCambiar={(id, n) => setCant((c) => ({ ...c, [id]: Math.max(0, n) }))}
            onAbrir={(id) => console.log('abrir detalle', id)}
          />
        ))}
      </div>
    </main>
  )
}
