import { useSyncExternalStore } from 'react'

/** true mientras se cumple la media query (se actualiza al cambiar el tamaño de la ventana). */
export function useMediaQuery(consulta: string): boolean {
  return useSyncExternalStore(
    (avisar) => {
      const mq = window.matchMedia(consulta)
      mq.addEventListener('change', avisar)
      return () => mq.removeEventListener('change', avisar)
    },
    () => window.matchMedia(consulta).matches,
    () => true,
  )
}
