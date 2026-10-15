import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useCatalogo } from '../catalogo/CatalogoContext'
import { CATEGORIAS, conteoPorCategoria, destacadoPrincipal, marcasDe } from '../catalogo/derivados'
import { ProductCard } from '../components/ProductCard'
import { VistaPreviaCatalogo } from '../components/VistaPreviaCatalogo'
import { useAbrirDetalle } from '../hooks/useAbrirDetalle'
import { useCotizacion } from '../cotizacion/CotizacionContext'
import { mensajeBusqueda, urlWhatsApp } from '../cotizacion/mensaje'

const CONFIANZA = ['Atención personalizada', 'Sin precios públicos', 'Consulta disponibilidad']

export function LandingPage() {
  const { productos, estado } = useCatalogo()
  const { agregar, cambiarCantidad, cantidadDe, totalItems, abrirDrawer } = useCotizacion()

  const abrirDetalle = useAbrirDetalle()
  const porCategoria = useMemo(() => conteoPorCategoria(productos), [productos])
  const marcas = useMemo(() => marcasDe(productos), [productos])
  const destacado = useMemo(() => destacadoPrincipal(productos), [productos])
  const categoriasConProductos = CATEGORIAS.filter((c) => (porCategoria[c.slug] ?? 0) > 0).length

  const cotizarPorWhatsApp = () => {
    if (totalItems > 0) abrirDrawer()
    else window.open(urlWhatsApp(mensajeBusqueda('')), '_blank', 'noopener')
  }

  return (
    <>
    <div className={`bento${destacado ? '' : ' bento--sin-destacado'}`}>
      <section className="bloque bento__mensaje" aria-labelledby="titulo-inicio">
        <span className="etiqueta">01 · Mensaje</span>
        <h1 id="titulo-inicio" className="bloque__titulo">Catálogo de productos <span className="acento">Enertek</span></h1>
        <p className="bloque__texto">Cargadores, cables, audio y más. Arma tu lista y recibe tu cotización por WhatsApp.</p>
        <div className="bloque__acciones">
          <button type="button" className="btn btn--primario" onClick={cotizarPorWhatsApp}>Cotizar por WhatsApp</button>
          <Link to="/catalogo" className="btn btn--secundario">Ver catálogo</Link>
        </div>
        {estado !== 'cargando' && productos.length > 0 && (
          <p className="etiqueta">
            {productos.length} {productos.length === 1 ? 'producto' : 'productos'} en {categoriasConProductos}{' '}
            {categoriasConProductos === 1 ? 'categoría' : 'categorías'}
          </p>
        )}
      </section>

      <section id="categorias" className="bloque bento__categorias" aria-labelledby="titulo-categorias">
        <span className="etiqueta">03 · Categorías</span>
        <h2 id="titulo-categorias" className="bloque__subtitulo">Categorías</h2>
        <div className="chips-fila">
          {CATEGORIAS.map((c) => (
            <Link key={c.slug} to={`/catalogo?categoria=${c.slug}`} className="chip">
              {c.nombre} <span className="chip__conteo">{porCategoria[c.slug] ?? 0}</span>
            </Link>
          ))}
        </div>
      </section>

      {destacado && (
        <section className="bento__destacado" aria-label="Producto destacado">
          <span className="etiqueta bento__etiqueta">02 · Destacado</span>
          <ProductCard
            producto={destacado}
            cantidad={cantidadDe(destacado.id)}
            onAgregar={agregar}
            onCambiar={cambiarCantidad}
            onAbrir={abrirDetalle}
            prioridad
          />
        </section>
      )}

      <section className="bloque bloque--rojo bento__cotizacion" aria-labelledby="titulo-cotizacion">
        <span className="etiqueta">04 · Cotización</span>
        <h2 id="titulo-cotizacion" className="bloque__subtitulo">Tu lista, sin vueltas</h2>
        <p className="bloque__texto">Agrega los productos que necesitas y envía la lista completa por WhatsApp.</p>
        <button type="button" className="btn btn--oscuro" onClick={abrirDrawer}>Armar cotización</button>
      </section>

      <section id="marcas" className="bloque bento__marcas" aria-labelledby="titulo-marcas">
        <span className="etiqueta">05 · Marcas</span>
        <h2 id="titulo-marcas" className="bloque__subtitulo">Marcas</h2>
        <div className="filtros__chips">
          {marcas.map((m) => (
            <Link key={m.nombre} to={`/catalogo?marca=${encodeURIComponent(m.nombre)}`} className="chip">
              {m.nombre} <span className="chip__conteo">{m.conteo}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="bloque bento__confianza" aria-label="Por qué Enertek">
        <span className="etiqueta">06 · Confianza</span>
        <ul className="confianza">
          {CONFIANZA.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </section>
    </div>
    <VistaPreviaCatalogo />
    </>
  )
}
