import { useEffect, useState, type FormEvent } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { desplazarA } from '../lib/scroll'

/** Debe coincidir con la ruta donde vive el catálogo; en otras rutas la búsqueda lleva a la portada. */
const RUTAS_CON_CATALOGO = ['/', '/catalogo']

/** Muestra los resultados si el catálogo no está ya a la vista. */
function mostrarResultados() {
  const el = document.getElementById('catalogo')
  if (!el) return
  const arriba = el.getBoundingClientRect().top
  if (arriba > 220 || arriba < -40) desplazarA('catalogo')
}

/**
 * Único buscador de la página. Escribe `q` en la URL (con replace, sin llenar el historial)
 * y se mantiene sincronizado cuando la URL cambia desde fuera (botón atrás, "Limpiar filtros").
 */
export function HeaderSearch() {
  const [params, setParams] = useSearchParams()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const qUrl = params.get('q') ?? ''

  const [texto, setTexto] = useState(qUrl)
  const [emitido, setEmitido] = useState(qUrl)
  const [qUrlVista, setQUrlVista] = useState(qUrl)
  if (qUrl !== qUrlVista) {
    setQUrlVista(qUrl)
    if (qUrl !== emitido) {
      setEmitido(qUrl)
      setTexto(qUrl)
    }
  }

  const aplicar = (valor: string, irAlCatalogo: boolean) => {
    setEmitido(valor)
    if (RUTAS_CON_CATALOGO.includes(pathname)) {
      setParams(
        (actual) => {
          const nuevo = new URLSearchParams(actual)
          if (valor.trim()) nuevo.set('q', valor)
          else nuevo.delete('q')
          return nuevo
        },
        { replace: true },
      )
    } else if (valor.trim()) {
      navigate(`/?q=${encodeURIComponent(valor)}#catalogo`)
      return
    }
    if (irAlCatalogo && valor.trim()) requestAnimationFrame(mostrarResultados)
  }

  // Búsqueda con debounce de ~250 ms al escribir
  useEffect(() => {
    if (texto === emitido) return
    const t = window.setTimeout(() => aplicar(texto, true), 250)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [texto, emitido])

  const enviar = (e: FormEvent) => {
    e.preventDefault()
    aplicar(texto, false)
    if (texto.trim()) desplazarA('catalogo')
  }

  const borrar = () => {
    setTexto('')
    aplicar('', false)
  }

  return (
    <form className="busqueda" role="search" onSubmit={enviar}>
      <input
        type="search"
        className="busqueda__campo"
        placeholder="Buscar por nombre o código"
        aria-label="Buscar por nombre o código"
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        autoComplete="off"
        enterKeyHint="search"
      />
      {texto && (
        <button type="button" className="busqueda__borrar" aria-label="Borrar búsqueda" onClick={borrar}>
          ×
        </button>
      )}
    </form>
  )
}
