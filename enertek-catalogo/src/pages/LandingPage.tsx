import { useMemo, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { useCatalogo } from '../catalogo/CatalogoContext'
import {
  CATEGORIAS,
  MIN_MARCAS,
  conteoPorCategoria,
  destacadoPrincipal,
  imagenesDe,
  marcasDe,
} from '../catalogo/derivados'
import { Badge } from '../components/Badge'
import { Catalogo } from '../components/Catalogo'
import { HORARIO, UBICACION, WHATSAPP_NUMERO, WHATSAPP_REAL } from '../config'
import { useCotizacion } from '../cotizacion/CotizacionContext'
import { mensajeBusqueda, urlWhatsApp } from '../cotizacion/mensaje'
import { useDetalleProducto } from '../hooks/useDetalleProducto'
import { useFiltrosCatalogo } from '../hooks/useFiltrosCatalogo'
import { desplazarA } from '../lib/scroll'

const PASOS = ['Elige productos', 'Ajusta cantidades', 'Envía por WhatsApp']

/** Áreas de la grilla: la fila de abajo solo existe si hay bloques opcionales. */
function areas(columnas: 'escritorio' | 'tablet', destacado: boolean, marcas: boolean, contacto: boolean): string {
  const fila = (...partes: [string, number][]) => `"${partes.map(([n, c]) => Array(c).fill(n).join(' ')).join(' ')}"`
  const filas: string[] = []
  if (columnas === 'escritorio') {
    filas.push(destacado ? fila(['pres', 5], ['dest', 4], ['cot', 3]) : fila(['pres', 5], ['cot', 7]))
    filas.push(fila(['pres', 5], ['cat', 7]))
    if (marcas && contacto) filas.push(fila(['mar', 6], ['con', 6]))
    else if (marcas) filas.push(fila(['mar', 12]))
    else if (contacto) filas.push(fila(['con', 12]))
  } else {
    filas.push(fila(['pres', 2]))
    filas.push(destacado ? fila(['dest', 1], ['cot', 1]) : fila(['cot', 2]))
    filas.push(fila(['cat', 2]))
    if (marcas && contacto) filas.push(fila(['mar', 1], ['con', 1]))
    else if (marcas) filas.push(fila(['mar', 2]))
    else if (contacto) filas.push(fila(['con', 2]))
  }
  return filas.join(' ')
}

export function LandingPage() {
  const { productos, estado } = useCatalogo()
  const { agregar, cambiarCantidad, cantidadDe, totalItems, abrirDrawer } = useCotizacion()
  const { filtros, setCategorias } = useFiltrosCatalogo()
  const detalle = useDetalleProducto()

  const porCategoria = useMemo(() => conteoPorCategoria(productos), [productos])
  const categorias = CATEGORIAS.filter((c) => (porCategoria[c.slug] ?? 0) > 0)
  const marcas = useMemo(() => marcasDe(productos), [productos])
  const destacado = useMemo(() => destacadoPrincipal(productos), [productos])

  const hayMarcas = marcas.length >= MIN_MARCAS
  const hayContacto = Boolean(HORARIO || UBICACION || WHATSAPP_REAL)
  const listo = estado !== 'cargando' && productos.length > 0

  const cotizarPorWhatsApp = () => {
    if (totalItems > 0) abrirDrawer()
    else window.open(urlWhatsApp(mensajeBusqueda('')), '_blank', 'noopener')
  }

  const elegirCategoria = (slug: string) => {
    setCategorias([slug])
    desplazarA('catalogo')
  }

  const estilo = {
    '--areas-escritorio': areas('escritorio', Boolean(destacado), hayMarcas, hayContacto),
    '--areas-tablet': areas('tablet', Boolean(destacado), hayMarcas, hayContacto),
  } as CSSProperties

  const fotoDestacado = destacado ? imagenesDe(destacado)[0] : undefined
  const cantidadDestacado = destacado ? cantidadDe(destacado.id) : 0

  return (
    <>
      <div className="bento" style={estilo}>
        <section className="bento__bloque bento__pres" aria-labelledby="titulo-inicio">
          <h1 id="titulo-inicio" className="bento__titulo">Todo para cargar, conectar e iluminar</h1>
          <p className="bento__texto">Catálogo de productos Enertek. Arma tu lista y recibe tu cotización por WhatsApp.</p>
          {listo && (
            <p className="bento__dato">
              {productos.length} {productos.length === 1 ? 'producto' : 'productos'} en {categorias.length}{' '}
              {categorias.length === 1 ? 'categoría' : 'categorías'}
            </p>
          )}
          <div className="bento__acciones">
            <button type="button" className="btn btn--blanco" onClick={() => desplazarA('catalogo')}>
              Ver catálogo
            </button>
            <button type="button" className="btn btn--contorno-blanco" onClick={cotizarPorWhatsApp}>
              Cotizar por WhatsApp
            </button>
          </div>
        </section>

        {destacado && (
          <section className="bento__bloque bento__claro bento__dest" aria-label="Producto destacado">
            <button
              type="button"
              className="destacado__foto"
              onClick={() => detalle.abrir(destacado.id)}
              aria-label={`Ver detalle de ${destacado.nombre}`}
            >
              {fotoDestacado ? (
                <img
                  src={fotoDestacado}
                  alt={destacado.nombre}
                  width={220}
                  height={220}
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                />
              ) : (
                <span className="destacado__vacio">{destacado.marca || destacado.categoria}</span>
              )}
            </button>
            <div className="destacado__datos">
              <Badge>Destacado</Badge>
              <h2 className="destacado__nombre">{destacado.nombre}</h2>
              <p className="destacado__meta">{destacado.categoria}</p>
              <p className="destacado__disp">
                {destacado.disponibilidad === 'disponible' ? 'Disponible' : 'Consultar disponibilidad'}
              </p>
              {cantidadDestacado === 0 ? (
                <button type="button" className="btn btn--oscuro btn--bloque" onClick={() => agregar(destacado)}>
                  Agregar a cotización
                </button>
              ) : (
                <div className="stepper" role="group" aria-label={`Cantidad de ${destacado.nombre}`}>
                  <button type="button" aria-label="Quitar uno" onClick={() => cambiarCantidad(destacado.id, cantidadDestacado - 1)}>−</button>
                  <output>{cantidadDestacado}</output>
                  <button type="button" aria-label="Agregar uno" onClick={() => cambiarCantidad(destacado.id, cantidadDestacado + 1)}>+</button>
                </div>
              )}
            </div>
          </section>
        )}

        <section className="bento__bloque bento__cot" aria-labelledby="titulo-cotizacion">
          <h2 id="titulo-cotizacion" className="bento__subtitulo">Cotiza por WhatsApp</h2>
          <ol className="pasos">
            {PASOS.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ol>
          <button type="button" className="btn btn--primario" onClick={abrirDrawer}>Armar cotización</button>
        </section>

        {categorias.length > 0 && (
          <section id="categorias" className="bento__bloque bento__cat" aria-labelledby="titulo-categorias">
            <h2 id="titulo-categorias" className="bento__subtitulo">Categorías</h2>
            <div className="bento__chips">
              {categorias.map((c) => (
                <button
                  key={c.slug}
                  type="button"
                  className={`chip${filtros.categorias.includes(c.slug) ? ' chip--activo' : ''}`}
                  aria-pressed={filtros.categorias.includes(c.slug)}
                  onClick={() => elegirCategoria(c.slug)}
                >
                  {c.nombre} <span className="chip__conteo">{porCategoria[c.slug]}</span>
                </button>
              ))}
            </div>
          </section>
        )}

        {hayMarcas && (
          <section id="marcas" className="bento__bloque bento__mar" aria-labelledby="titulo-marcas">
            <h2 id="titulo-marcas" className="bento__subtitulo">Marcas</h2>
            <div className="bento__chips">
              {marcas.map((m) => (
                <Link key={m.nombre} to={`/?marca=${encodeURIComponent(m.nombre)}#catalogo`} className="chip">
                  {m.nombre} <span className="chip__conteo">{m.conteo}</span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {hayContacto && (
          <section className="bento__bloque bento__con" aria-labelledby="titulo-contacto">
            <h2 id="titulo-contacto" className="bento__subtitulo">Contacto</h2>
            <ul className="contacto">
              {WHATSAPP_REAL && (
                <li>
                  <a href={`https://wa.me/${WHATSAPP_NUMERO}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
                </li>
              )}
              {HORARIO && <li>{HORARIO}</li>}
              {UBICACION && <li>{UBICACION}</li>}
            </ul>
          </section>
        )}
      </div>

      <section id="catalogo" className="seccion-catalogo" aria-labelledby="titulo-catalogo">
        <h2 id="titulo-catalogo" className="seccion-catalogo__titulo">Catálogo</h2>
        <Catalogo />
      </section>
    </>
  )
}
