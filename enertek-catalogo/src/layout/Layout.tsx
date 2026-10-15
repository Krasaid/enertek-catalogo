import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { HORARIO, UBICACION, WHATSAPP_NUMERO } from '../config'
import { reiniciarScrollGuardado } from '../components/pilaCapas'
import { useCotizacion } from '../cotizacion/CotizacionContext'

const TITULOS: Record<string, string> = {
  '/': 'Enertek · Catálogo de productos',
  '/catalogo': 'Catálogo · Enertek',
}

const DESCRIPCIONES: Record<string, string> = {
  '/': 'Catálogo de productos Enertek: cargadores, cables, audio, iluminación y más. Arma tu lista y recibe tu cotización por WhatsApp.',
  '/catalogo': 'Busca y filtra los productos de Enertek por categoría, marca y conector. Agrégalos a tu cotización y envíala por WhatsApp.',
}

export function Layout() {
  const { totalItems, abrirDrawer, drawerAbierto } = useCotizacion()
  const { pathname, hash } = useLocation()
  const [menuAbierto, setMenuAbierto] = useState(false)

  // Scroll arriba al cambiar de ruta (o al ancla si hay #hash) y título por ruta
  useEffect(() => {
    document.title = TITULOS[pathname] ?? 'No encontrado · Enertek'
    const descripcion = DESCRIPCIONES[pathname] ?? DESCRIPCIONES['/']
    document.querySelector('meta[name="description"]')?.setAttribute('content', descripcion)
    const destino = hash ? document.getElementById(hash.slice(1)) : null
    if (destino) destino.scrollIntoView()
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

  const cerrarMenu = () => setMenuAbierto(false)
  // Desde otra ruta, el enlace navega a /#ancla y el efecto de arriba hace el scroll;
  // si ya estamos en la landing, el hash puede no cambiar, así que se hace aquí
  const irAAncla = (id: string) => {
    cerrarMenu()
    if (pathname === '/') document.getElementById(id)?.scrollIntoView()
  }
  const hayBarra = totalItems > 0

  return (
    <>
      <a href="#contenido" className="saltar">Saltar al contenido</a>
      <header className="cabecera">
        <div className="contenedor cabecera__fila">
          <Link to="/" className="cabecera__logo" onClick={cerrarMenu}>ENERTEK</Link>

          <nav
            id="menu-principal"
            className={`cabecera__nav${menuAbierto ? ' cabecera__nav--abierto' : ''}`}
            aria-label="Principal"
          >
            <NavLink to="/catalogo" onClick={cerrarMenu}>Catálogo</NavLink>
            <Link to="/#categorias" onClick={() => irAAncla('categorias')}>Categorías</Link>
            <Link to="/#marcas" onClick={() => irAAncla('marcas')}>Marcas</Link>
            <a href="#contacto" onClick={cerrarMenu}>Contacto</a>
          </nav>

          <div className="cabecera__acciones">
            <button
              type="button"
              id="boton-cotizar"
              className="btn btn--oscuro"
              onClick={() => {
                cerrarMenu()
                abrirDrawer()
              }}
            >
              Cotizar (<span className={totalItems > 0 ? 'contador contador--activo-claro' : 'contador'}>{totalItems}</span>)
            </button>
            <button
              type="button"
              className="btn btn--secundario cabecera__menu"
              aria-expanded={menuAbierto}
              aria-controls="menu-principal"
              onClick={() => setMenuAbierto((v) => !v)}
            >
              Menú
            </button>
          </div>
        </div>
      </header>

      <main id="contenido" tabIndex={-1} className={`contenedor principal${hayBarra ? ' principal--con-barra' : ''}`}>
        <Outlet />
      </main>

      <p className="solo-lectores" role="status" aria-live="polite">
        {anuncios > 0 ? `Agregado a la cotización${anuncios % 2 ? '' : ' '}` : ''}
      </p>

      {hayBarra && !drawerAbierto && (
        <button type="button" className="barra-cotizacion" onClick={abrirDrawer}>
          <span>Cotización (<span className="contador contador--activo-claro">{totalItems}</span>)</span>
          <span className="barra-cotizacion__enviar">Enviar</span>
        </button>
      )}

      <footer id="contacto" className="pie-sitio">
        <div className="contenedor pie-sitio__fila">
          <div>
            <span className="etiqueta">WhatsApp</span>
            <p><a href={`https://wa.me/${WHATSAPP_NUMERO}`} target="_blank" rel="noopener noreferrer">Escríbenos</a></p>
          </div>
          <div>
            <span className="etiqueta">Horario</span>
            <p>{HORARIO}</p>
          </div>
          <div>
            <span className="etiqueta">Ubicación</span>
            <p>{UBICACION}</p>
          </div>
        </div>
      </footer>
    </>
  )
}
