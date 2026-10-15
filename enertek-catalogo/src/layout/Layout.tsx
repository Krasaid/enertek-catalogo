import { useEffect, useMemo, useState } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { useCatalogo } from '../catalogo/CatalogoContext'
import { conteoPorCategoria } from '../catalogo/derivados'
import { HeaderSearch } from '../components/HeaderSearch'
import { reiniciarScrollGuardado } from '../components/pilaCapas'
import { HORARIO, UBICACION, WHATSAPP_NUMERO, WHATSAPP_REAL } from '../config'
import { useCotizacion } from '../cotizacion/CotizacionContext'
import { desplazarA } from '../lib/scroll'

const TITULOS: Record<string, string> = {
  '/': 'Enertek · Catálogo de productos',
  '/catalogo': 'Catálogo · Enertek',
}

const DESCRIPCIONES: Record<string, string> = {
  '/': 'Catálogo de productos Enertek: cargadores, cables, audio, iluminación y más. Arma tu lista y recibe tu cotización por WhatsApp.',
  '/catalogo': 'Busca y filtra los productos de Enertek por categoría y marca. Agrégalos a tu cotización y envíala por WhatsApp.',
}

export function Layout() {
  const { totalItems, abrirDrawer, drawerAbierto } = useCotizacion()
  const { productos } = useCatalogo()
  const { pathname, hash } = useLocation()

  // Solo hay enlace a un destino si existe de verdad
  const hayCategorias = useMemo(() => Object.keys(conteoPorCategoria(productos)).length > 0, [productos])
  const hayContacto = Boolean(HORARIO || UBICACION || WHATSAPP_REAL)

  // Scroll arriba al cambiar de ruta (o al ancla si hay #hash) y título por ruta
  useEffect(() => {
    document.title = TITULOS[pathname] ?? 'No encontrado · Enertek'
    const descripcion = DESCRIPCIONES[pathname] ?? DESCRIPCIONES['/']
    document.querySelector('meta[name="description"]')?.setAttribute('content', descripcion)
    if (hash && document.getElementById(hash.slice(1))) desplazarA(hash.slice(1))
    else {
      reiniciarScrollGuardado()
      window.scrollTo(0, 0)
    }
  }, [pathname, hash])

  // Anuncio accesible cuando sube el total de la cotización
  const [totalVisto, setTotalVisto] = useState(totalItems)
  const [anuncios, setAnuncios] = useState(0)
  if (totalItems !== totalVisto) {
    setTotalVisto(totalItems)
    if (totalItems > totalVisto) setAnuncios((n) => n + 1)
  }

  // Desde otra ruta, el enlace navega a /#ancla y el efecto de arriba hace el scroll;
  // si ya estamos en la landing, el hash puede no cambiar, así que se hace aquí
  const irAAncla = (id: string) => {
    if (pathname === '/') desplazarA(id)
  }
  const hayBarra = totalItems > 0

  return (
    <>
      <a href="#contenido" className="saltar">Saltar al contenido</a>
      <header className="cabecera">
        <div className="contenedor cabecera__fila">
          <Link to="/" className="cabecera__logo">ENERTEK</Link>

          <div className="cabecera__buscador">
            <HeaderSearch />
          </div>

          <nav className="cabecera__nav" aria-label="Principal">
            <Link to="/#catalogo" onClick={() => irAAncla('catalogo')}>Catálogo</Link>
            {hayCategorias && <Link to="/#categorias" onClick={() => irAAncla('categorias')}>Categorías</Link>}
            {hayContacto && <a href="#contacto">Contacto</a>}
          </nav>

          <button type="button" id="boton-cotizar" className="btn btn--oscuro cabecera__cotizar" onClick={abrirDrawer}>
            <span className="cabecera__cotizar-texto">Mi cotización</span>
            <span className={totalItems > 0 ? 'contador contador--activo' : 'contador'} aria-label={`${totalItems} productos`}>
              {totalItems}
            </span>
          </button>
        </div>
      </header>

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
            <p>Catálogo de productos</p>
          </div>
          {WHATSAPP_REAL && (
            <div>
              <span className="etiqueta">WhatsApp</span>
              <p><a href={`https://wa.me/${WHATSAPP_NUMERO}`} target="_blank" rel="noopener noreferrer">Escríbenos</a></p>
            </div>
          )}
          {HORARIO && (
            <div>
              <span className="etiqueta">Horario</span>
              <p>{HORARIO}</p>
            </div>
          )}
          {UBICACION && (
            <div>
              <span className="etiqueta">Ubicación</span>
              <p>{UBICACION}</p>
            </div>
          )}
        </div>
      </footer>

      {hayBarra && !drawerAbierto && (
        <div className="barra-cotizacion">
          <span>Cotización <span className="contador contador--activo">{totalItems}</span></span>
          <button type="button" className="btn btn--primario" onClick={abrirDrawer}>Ver cotización</button>
        </div>
      )}
    </>
  )
}
