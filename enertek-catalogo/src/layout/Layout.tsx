import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useCatalogo } from '../catalogo/CatalogoContext'
import { conteoPorCategoria } from '../catalogo/derivados'
import { EnlaceSeccion } from '../components/EnlaceSeccion'
import { HeaderSearch } from '../components/HeaderSearch'
import { reiniciarScrollGuardado } from '../components/pilaCapas'
import { HORARIO, SITIO_URL, UBICACION, WHATSAPP_REAL, WHATSAPP_VISIBLE } from '../config'
import { puntos } from '../config/ubicaciones'
import { useCotizacion } from '../cotizacion/CotizacionContext'
import { urlChatVacio } from '../cotizacion/mensaje'
import { useCabeceraBuscador } from '../hooks/useCabeceraBuscador'
import { desplazarA } from '../lib/scroll'

interface SeoRuta {
  titulo: string
  descripcion: string
  ruta: string
  indexable?: boolean
}

const SEO: Record<string, SeoRuta> = {
  '/': {
    titulo: 'Enertek · Catálogo de productos',
    descripcion:
      'Catálogo de productos Enertek: cargadores, cables, audio, iluminación y más. Arma tu lista y recibe tu cotización por WhatsApp.',
    ruta: '/',
  },
  '/catalogo': {
    titulo: 'Catálogo · Enertek',
    descripcion:
      'Busca y filtra los productos de Enertek por categoría y marca. Agrégalos a tu cotización y envíala por WhatsApp.',
    ruta: '/catalogo',
  },
}

const SEO_DEFECTO: SeoRuta = {
  titulo: 'No encontrado · Enertek',
  descripcion: 'No encontramos esa página en Enertek. Explora el catálogo de productos.',
  ruta: '/',
  indexable: false,
}

const fijarContenido = (selector: string, contenido: string) => {
  document.querySelector(selector)?.setAttribute('content', contenido)
}

export function Layout() {
  const { totalItems, abrirDrawer, drawerAbierto, aviso, cerrarAviso, deshacerAgregado } = useCotizacion()
  const { productos, estado } = useCatalogo()
  const { pathname, hash } = useLocation()
  const campoBusqueda = useRef<HTMLInputElement>(null)
  const cabecera = useCabeceraBuscador(campoBusqueda)
  // Ancla a la que hay que volver a desplazarse cuando termine de cargar el catálogo
  const anclaPendiente = useRef<string | null>(null)

  // Solo hay enlace a un destino si existe de verdad
  const hayCategorias = useMemo(() => Object.keys(conteoPorCategoria(productos)).length > 0, [productos])
  const hayContacto = Boolean(HORARIO || UBICACION || WHATSAPP_REAL)

  // Scroll arriba al cambiar de ruta (o al ancla si hay #hash) y metadatos SEO por ruta
  useEffect(() => {
    if (!pathname.startsWith('/producto/')) {
      // La ficha de producto fija sus propios metadatos; aquí se cubren el resto de rutas
      const seo = SEO[pathname] ?? SEO_DEFECTO
      const url = `${SITIO_URL}${seo.ruta}`

      document.title = seo.titulo
      fijarContenido('meta[name="description"]', seo.descripcion)
      fijarContenido('meta[name="robots"]', seo.indexable === false ? 'noindex, follow' : 'index, follow')
      fijarContenido('meta[property="og:title"]', seo.titulo)
      fijarContenido('meta[property="og:description"]', seo.descripcion)
      fijarContenido('meta[property="og:url"]', url)
      fijarContenido('meta[name="twitter:title"]', seo.titulo)
      fijarContenido('meta[name="twitter:description"]', seo.descripcion)
      document.querySelector('link[rel="canonical"]')?.setAttribute('href', url)
    }
    const id = hash.slice(1)
    if (id && document.getElementById(id)) desplazarA(id)
    else {
      reiniciarScrollGuardado()
      window.scrollTo(0, 0)
    }
    // Si los productos aún cargan, el contenido cambiará de alto (o la sección aún no existe): se corrige después
    anclaPendiente.current = id && estado === 'cargando' ? id : null
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, hash])

  // Con el catálogo ya cargado, vuelve al ancla una sola vez, salvo que la persona ya haya empezado a desplazarse
  useEffect(() => {
    const id = anclaPendiente.current
    if (estado === 'cargando' || !id) return
    anclaPendiente.current = null
    desplazarA(id, false)
  }, [estado])
  useEffect(() => {
    const cancelar = () => {
      anclaPendiente.current = null
    }
    const eventos = ['wheel', 'touchmove', 'keydown', 'pointerdown'] as const
    eventos.forEach((e) => window.addEventListener(e, cancelar, { passive: true }))
    return () => eventos.forEach((e) => window.removeEventListener(e, cancelar))
  }, [])

  // Anuncio accesible cuando sube el total de la cotización
  const [totalVisto, setTotalVisto] = useState(totalItems)
  useEffect(() => {
    if (!aviso) return
    const timer = window.setTimeout(cerrarAviso, 3000)
    return () => window.clearTimeout(timer)
  }, [aviso, cerrarAviso])
  const [anuncios, setAnuncios] = useState(0)
  if (totalItems !== totalVisto) {
    setTotalVisto(totalItems)
    if (totalItems > totalVisto) setAnuncios((n) => n + 1)
  }

  // Estando ya en el inicio, "Inicio" y el logo no navegan: llevan arriba
  const alInicio = () => {
    if (pathname !== '/') return
    const reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reducido ? 'auto' : 'smooth' })
  }
  const hayBarra = totalItems > 0

  return (
    <>
      <a href="#contenido" className="saltar">Saltar al contenido</a>
      <header
        className={`cabecera${cabecera.compacta ? ' cabecera--compacta' : ''}${cabecera.buscadorVisible ? ' cabecera--busca' : ''}`}
      >
        <div className="contenedor cabecera__fila">
          <Link to="/" className="cabecera__logo" onClick={alInicio}>ENERTEK</Link>

          <div className="cabecera__buscador" id="buscador-cabecera" {...cabecera.propsEnfoque}>
            <HeaderSearch campo={campoBusqueda} onEscape={cabecera.cerrar} />
          </div>

          <nav className="cabecera__nav" aria-label="Principal">
            <NavLink to="/catalogo">Catálogo</NavLink>
            {hayCategorias && <EnlaceSeccion id="categorias">Categorías</EnlaceSeccion>}
            {puntos.length > 0 && <EnlaceSeccion id="encontrarnos">Dónde estamos</EnlaceSeccion>}
            {hayContacto && <EnlaceSeccion id="contacto">Contacto</EnlaceSeccion>}
          </nav>

          {/* Solo en móvil y con el encabezado compacto; ocupa su sitio siempre para que nada se mueva */}
          <button
            type="button"
            className="cabecera__lupa"
            aria-label={cabecera.buscadorVisible ? 'Cerrar búsqueda' : 'Buscar productos'}
            aria-expanded={cabecera.buscadorVisible}
            aria-controls="buscador-cabecera"
            onMouseDown={(e) => e.preventDefault()}
            onClick={cabecera.alternar}
          >
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5" />
            </svg>
          </button>

          <button type="button" id="boton-cotizar" className="btn btn--oscuro cabecera__cotizar" onClick={abrirDrawer}>
            <span className="cabecera__cotizar-texto">Mi cotización</span>
            <span key={totalItems} className={totalItems > 0 ? 'contador contador--activo contador--cambia' : 'contador contador--cambia'} aria-label={`${totalItems} productos`}>
              {totalItems}
            </span>
          </button>
        </div>
      </header>

      {aviso && !drawerAbierto && (
        <div className="toast-cotizacion" role="status" aria-live="polite" key={aviso.id}>
          <div className="toast-cotizacion__escritorio">
            <strong>Agregado a tu cotización</strong>
            <span className="toast-cotizacion__nombre">{aviso.nombre}</span>
            <button type="button" className="btn btn--primario" onClick={() => { cerrarAviso(); abrirDrawer() }}>Ver lista</button>
          </div>
          <div className="toast-cotizacion__movil">
            <span className="toast-cotizacion__nombre">Agregado: {aviso.nombre}</span>
            <button type="button" className="btn btn--secundario" onClick={deshacerAgregado}>Deshacer</button>
          </div>
        </div>
      )}

      <main id="contenido" tabIndex={-1} className="contenedor principal">
        <Outlet />
      </main>

      <p className="solo-lectores" role="status" aria-live="polite">
        {anuncios > 0 ? `Agregado a la cotización${anuncios % 2 ? '' : ' '}` : ''}
      </p>

      <footer id="contacto" className={`pie-sitio${hayBarra ? ' pie-sitio--con-barra' : ''}`}>
        <div className="contenedor pie-sitio__fila">
          <div>
            <span className="pie-sitio__marca">ENERTEK</span>
          </div>

          {hayContacto && (
            <div>
              <span className="etiqueta">Contacto</span>
              {WHATSAPP_REAL && (
                <p>
                  WhatsApp:{' '}
                  <a href={urlChatVacio()} target="_blank" rel="noopener noreferrer">{WHATSAPP_VISIBLE}</a>
                </p>
              )}
              {HORARIO && <p>Horario de atención: {HORARIO}</p>}
              {UBICACION && <p>{UBICACION}</p>}
            </div>
          )}

          <nav aria-label="Enlaces del sitio">
            <span className="etiqueta">Enlaces</span>
            <ul className="pie-sitio__enlaces">
              <li><Link to="/" onClick={alInicio}>Inicio</Link></li>
              <li><Link to="/catalogo">Catálogo</Link></li>
              {puntos.length > 0 && <li><EnlaceSeccion id="encontrarnos">Dónde estamos</EnlaceSeccion></li>}
              <li><EnlaceSeccion id="contacto">Contacto</EnlaceSeccion></li>
            </ul>
          </nav>
        </div>
      </footer>

      {WHATSAPP_REAL && !drawerAbierto && <a className="whatsapp-flotante" href={urlChatVacio()} target="_blank" rel="noopener noreferrer" aria-label="Escribir por WhatsApp">
        <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 11.5a8 8 0 0 1-11.7 7.1L4 20l1.4-4.3A8 8 0 1 1 20 11.5Z"/><path d="M9 8.5c.2 3.2 2.3 5.3 5.5 5.7l1.3-1.3 2 1.2c-.5 1.5-1.7 2.2-3.2 2.1-4.5-.3-7.6-3.4-7.8-7.8 0-1.4.7-2.5 2-3Z"/></svg>
      </a>}
      {hayBarra && !drawerAbierto && !pathname.startsWith('/producto/') && (
        <div className="barra-cotizacion">
          <span>Cotización <span className="contador contador--activo">{totalItems}</span></span>
          <button type="button" className="btn btn--primario" onClick={abrirDrawer}>Ver cotización</button>
        </div>
      )}
    </>
  )
}
