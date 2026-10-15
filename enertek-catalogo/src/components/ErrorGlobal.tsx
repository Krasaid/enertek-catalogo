import { Component, type ErrorInfo, type ReactNode } from 'react'
import { urlWhatsApp, mensajeBusqueda } from '../cotizacion/mensaje'

interface Estado {
  fallo: boolean
}

/** Error boundary global: ante un error inesperado ofrece recargar o escribir por WhatsApp. */
export class ErrorGlobal extends Component<{ children: ReactNode }, Estado> {
  state: Estado = { fallo: false }

  static getDerivedStateFromError(): Estado {
    return { fallo: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(error, info.componentStack)
  }

  render() {
    if (!this.state.fallo) return this.props.children
    return (
      <div className="contenedor principal pagina-error" role="alert">
        <h1>Algo salió mal</h1>
        <p>Recarga la página. Si sigue pasando, escríbenos por WhatsApp.</p>
        <div className="bloque__acciones">
          <button type="button" className="btn btn--oscuro" onClick={() => window.location.reload()}>
            Recargar
          </button>
          <a className="btn btn--secundario" href={urlWhatsApp(mensajeBusqueda(''))} target="_blank" rel="noopener noreferrer">
            Escribir por WhatsApp
          </a>
        </div>
      </div>
    )
  }
}
