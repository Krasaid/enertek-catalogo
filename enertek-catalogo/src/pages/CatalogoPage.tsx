import { useMemo, useState } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'
import { useCatalogo } from '../catalogo/CatalogoContext'
import { filtrarProductos } from '../catalogo/filtros'
import { useCotizacion } from '../cotizacion/CotizacionContext'
import { useFiltrosCatalogo } from '../hooks/useFiltrosCatalogo'
import { CajaBusqueda } from '../components/CajaBusqueda'
import { ProductCard } from '../components/ProductCard'

const POR_PAGINA = 24

export function CatalogoPage() {
  const { productos, estado, reintentar } = useCatalogo()
  const { agregar, cambiarCantidad, cantidadDe } = useCotizacion()
  const { filtros, activos, setQ, limpiar } = useFiltrosCatalogo()

  // El buscador se remonta cuando la URL cambia desde fuera (botón atrás, "Limpiar filtros")
  const location = useLocation()
  const tipoNavegacion = useNavigationType()
  const [claveVista, setClaveVista] = useState(location.key)
  const [reinicio, setReinicio] = useState(0)
  if (location.key !== claveVista) {
    setClaveVista(location.key)
    if (tipoNavegacion === 'POP') setReinicio((r) => r + 1)
  }

  // "Cargar más" vuelve a 24 cuando cambian los filtros
  const firma = JSON.stringify(filtros)
  const [firmaVista, setFirmaVista] = useState(firma)
  const [visibles, setVisibles] = useState(POR_PAGINA)
  if (firma !== firmaVista) {
    setFirmaVista(firma)
    setVisibles(POR_PAGINA)
  }

  const resultado = useMemo(() => filtrarProductos(productos, filtros), [productos, filtros])

  if (estado === 'cargando') return <p>Cargando…</p>
  if (estado === 'error')
    return (
      <div>
        <p>No pudimos cargar el catálogo.</p>
        <button className="btn btn--oscuro" onClick={reintentar}>Reintentar</button>
      </div>
    )

  const mostrados = resultado.slice(0, visibles)

  return (
    <div className="catalogo">
      <div className="catalogo__barra">
        <CajaBusqueda key={reinicio} inicial={filtros.q} onBuscar={setQ} />
        <p className="catalogo__conteo" aria-live="polite">
          {resultado.length} {resultado.length === 1 ? 'producto' : 'productos'}
        </p>
        {activos && (
          <button
            type="button"
            className="btn btn--secundario"
            onClick={() => {
              setReinicio((r) => r + 1)
              limpiar()
            }}
          >
            Limpiar filtros
          </button>
        )}
      </div>

      <div className="grilla">
        {mostrados.map((p) => (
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

      {resultado.length > mostrados.length && (
        <div className="catalogo__mas">
          <button type="button" className="btn btn--secundario" onClick={() => setVisibles((v) => v + POR_PAGINA)}>
            Cargar más
          </button>
        </div>
      )}
    </div>
  )
}
