import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useCatalogo } from '../catalogo/CatalogoContext'
import { CATEGORIAS, conteoPorCategoria } from '../catalogo/derivados'
import { FILTROS_VACIOS, filtrarProductos } from '../catalogo/filtros'
import { useCotizacion } from '../cotizacion/CotizacionContext'
import { useAbrirDetalle } from '../hooks/useAbrirDetalle'
import { ProductCard } from './ProductCard'

const CANTIDAD = 8

/** 8 productos con chips de categoría (estado local) y enlace al catálogo completo. */
export function VistaPreviaCatalogo() {
  const { productos, estado } = useCatalogo()
  const { agregar, cambiarCantidad, cantidadDe } = useCotizacion()
  const abrirDetalle = useAbrirDetalle()
  const [categoria, setCategoria] = useState<string | null>(null)

  const porCategoria = useMemo(() => conteoPorCategoria(productos), [productos])
  const visibles = useMemo(
    () => filtrarProductos(productos, { ...FILTROS_VACIOS, categorias: categoria ? [categoria] : [] }).slice(0, CANTIDAD),
    [productos, categoria],
  )

  if (estado !== 'listo' || productos.length === 0) return null

  return (
    <section className="vista-previa" aria-labelledby="titulo-vista-previa">
      <h2 id="titulo-vista-previa" className="bloque__subtitulo">Del catálogo</h2>
      <div className="chips-fila">
        <button type="button" className={`chip${categoria === null ? ' chip--activo' : ''}`} aria-pressed={categoria === null} onClick={() => setCategoria(null)}>
          Todo
        </button>
        {CATEGORIAS.filter((c) => (porCategoria[c.slug] ?? 0) > 0).map((c) => (
          <button
            key={c.slug}
            type="button"
            className={`chip${categoria === c.slug ? ' chip--activo' : ''}`}
            aria-pressed={categoria === c.slug}
            onClick={() => setCategoria(c.slug)}
          >
            {c.nombre}
          </button>
        ))}
      </div>
      <div className="grilla">
        {visibles.map((p) => (
          <ProductCard
            key={p.id}
            producto={p}
            cantidad={cantidadDe(p.id)}
            onAgregar={agregar}
            onCambiar={cambiarCantidad}
            onAbrir={abrirDetalle}
          />
        ))}
      </div>
      <div className="catalogo__mas">
        <Link to={categoria ? `/catalogo?categoria=${categoria}` : '/catalogo'} className="btn btn--oscuro">
          Ver catálogo completo
        </Link>
      </div>
    </section>
  )
}
