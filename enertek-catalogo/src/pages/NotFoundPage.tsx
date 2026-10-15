import { Link } from 'react-router-dom'
import { mensajeBusqueda, urlWhatsApp } from '../cotizacion/mensaje'

export function NotFoundPage() {
  return (
    <div className="pagina-error">
      <h1>No encontramos esa página</h1>
      <p>Puede que el enlace esté mal escrito o que la página ya no exista.</p>
      <div className="bloque__acciones">
        <Link to="/catalogo" className="btn btn--oscuro">Ver catálogo</Link>
        <a className="btn btn--secundario" href={urlWhatsApp(mensajeBusqueda(''))} target="_blank" rel="noopener noreferrer">
          Escribir por WhatsApp
        </a>
      </div>
    </div>
  )
}
