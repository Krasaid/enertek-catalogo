import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useCatalogo } from '../catalogo/CatalogoContext'
import { CATEGORIAS, conteoPorCategoria } from '../catalogo/derivados'
import { useFiltrosCatalogo } from '../hooks/useFiltrosCatalogo'
import { desplazarA } from '../lib/scroll'

const ICONOS: Record<string, string> = {
  todos: 'M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h6v6h-6z',
  cargadores: 'M9 2v5 M15 2v5 M6 7h12v4a6 6 0 0 1-12 0z M12 17v5',
  cables: 'M6 3v3 M10 3v3 M4 6h8v3a4 4 0 0 1-8 0z M8 13v2a4 4 0 0 0 4 4h4 M16 17v4 M20 17v4 M14 21h8',
  audio: 'M4 14v-2a8 8 0 0 1 16 0v2 M4 14h3v6H5a1 1 0 0 1-1-1z M20 14h-3v6h2a1 1 0 0 0 1-1z',
  iluminacion: 'M9 18h6 M10 21h4 M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z',
  baterias: 'M3 8h15a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z M21 11v2 M6 11v2 M10 11v2',
  'hogar-y-varios': 'M3 11l9-8 9 8 M5 10v10h14V10 M10 20v-6h4v6',
}

function Icono({ slug }: { slug: string }) {
  return (
    <svg className="cat__icono" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICONOS[slug] ?? ICONOS.todos} />
    </svg>
  )
}

interface Props {
  /**
   * `enlaces` (inicio): cada categoría abre /catalogo ya filtrada.
   * `filtro` (/catalogo): cada categoría filtra el catálogo de la propia página.
   */
  modo?: 'enlaces' | 'filtro'
}

/** Accesos por categoría (solo las que tienen productos) con "Todos". */
export function CategoriasBarra({ modo = 'filtro' }: Props) {
  const { productos } = useCatalogo()
  const { filtros, setCategorias } = useFiltrosCatalogo()
  const conteo = useMemo(() => conteoPorCategoria(productos), [productos])
  const disponibles = CATEGORIAS.filter((c) => (conteo[c.slug] ?? 0) > 0)

  if (disponibles.length === 0) return null

  const elegir = (slugs: string[]) => {
    setCategorias(slugs)
    desplazarA('catalogo')
  }
  const sinCategoria = filtros.categorias.length === 0

  return (
    <section id="categorias" className="categorias" aria-labelledby="titulo-categorias">
      <h2 id="titulo-categorias" className="seccion__titulo">Categorías</h2>
      <div className="categorias__lista">
        {modo === 'enlaces' ? (
          <>
            <Link to="/catalogo" className="cat">
              <Icono slug="todos" />
              <span className="cat__nombre">Todos</span>
              <span className="cat__conteo">{productos.length}</span>
            </Link>
            {disponibles.map((c) => (
              <Link key={c.slug} to={{ pathname: '/catalogo', search: `?categoria=${c.slug}` }} className="cat">
                <Icono slug={c.slug} />
                <span className="cat__nombre">{c.nombre}</span>
                <span className="cat__conteo">{conteo[c.slug]}</span>
              </Link>
            ))}
          </>
        ) : (
          <>
            <button type="button" className={`cat${sinCategoria ? ' cat--activa' : ''}`} aria-pressed={sinCategoria} onClick={() => elegir([])}>
              <Icono slug="todos" />
              <span className="cat__nombre">Todos</span>
              <span className="cat__conteo">{productos.length}</span>
            </button>
            {disponibles.map((c) => {
              const activa = filtros.categorias.includes(c.slug)
              return (
                <button key={c.slug} type="button" className={`cat${activa ? ' cat--activa' : ''}`} aria-pressed={activa} onClick={() => elegir([c.slug])}>
                  <Icono slug={c.slug} />
                  <span className="cat__nombre">{c.nombre}</span>
                  <span className="cat__conteo">{conteo[c.slug]}</span>
                </button>
              )
            })}
          </>
        )}
      </div>
    </section>
  )
}
