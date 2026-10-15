import { useEffect, useRef } from 'react'

let contador = 0

/**
 * Hace que una capa (drawer, bottom sheet) se cierre con el botón atrás.
 * Al abrir agrega una entrada al historial; al retroceder la capa se cierra; si se cierra
 * por otra vía (X, Escape, fondo) se retrocede la entrada que se había agregado.
 */
export function useCapaConHistorial(abierta: boolean, cerrar: () => void) {
  const id = useRef(0)
  const empujada = useRef(false)
  const pendiente = useRef<number | null>(null)

  useEffect(() => {
    if (!abierta) return

    if (pendiente.current !== null) {
      // Re-ejecución inmediata del efecto (StrictMode o cambio de `cerrar`): se reutiliza la entrada
      window.clearTimeout(pendiente.current)
      pendiente.current = null
    } else {
      id.current = ++contador
      window.history.pushState({ ...window.history.state, capa: id.current }, '')
      empujada.current = true
    }

    const alRetroceder = () => {
      empujada.current = false
      cerrar()
    }
    window.addEventListener('popstate', alRetroceder)

    return () => {
      window.removeEventListener('popstate', alRetroceder)
      if (!empujada.current) return
      // Diferido para poder cancelarlo si el efecto se vuelve a ejecutar enseguida
      pendiente.current = window.setTimeout(() => {
        pendiente.current = null
        // Solo se retrocede si la entrada actual sigue siendo la de esta capa
        // (si hubo una navegación, la entrada ya no es nuestra y no se toca)
        if (empujada.current && window.history.state?.capa === id.current) {
          empujada.current = false
          window.history.back()
        } else {
          empujada.current = false
        }
      }, 0)
    }
  }, [abierta, cerrar])
}
