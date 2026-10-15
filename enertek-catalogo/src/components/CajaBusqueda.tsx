import { useEffect, useRef, useState } from 'react'

interface Props {
  inicial: string
  onBuscar: (q: string) => void
}

/** Buscador con debounce de ~150 ms. El padre lo remonta (key) cuando la URL cambia desde fuera. */
export function CajaBusqueda({ inicial, onBuscar }: Props) {
  const [texto, setTexto] = useState(inicial)
  const emitido = useRef(inicial)

  useEffect(() => {
    if (texto === emitido.current) return
    const t = window.setTimeout(() => {
      emitido.current = texto
      onBuscar(texto)
    }, 150)
    return () => window.clearTimeout(t)
  }, [texto, onBuscar])

  const borrar = () => {
    setTexto('')
    emitido.current = ''
    onBuscar('')
  }

  return (
    <div className="buscador">
      <input
        type="search"
        className="buscador__campo"
        placeholder="Buscar por nombre o código"
        aria-label="Buscar por nombre o código"
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        autoComplete="off"
      />
      {texto && (
        <button type="button" className="buscador__borrar" aria-label="Borrar búsqueda" onClick={borrar}>
          ×
        </button>
      )}
    </div>
  )
}
