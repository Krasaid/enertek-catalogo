import { useSyncExternalStore } from 'react'

export type ModoPantalla = 'movil' | 'tablet' | 'escritorio'

const CONSULTAS = ['(min-width: 1024px)', '(min-width: 640px)']

function suscribir(avisar: () => void) {
  const mqs = CONSULTAS.map((c) => window.matchMedia(c))
  mqs.forEach((m) => m.addEventListener('change', avisar))
  return () => mqs.forEach((m) => m.removeEventListener('change', avisar))
}

function leer(): ModoPantalla {
  if (window.matchMedia(CONSULTAS[0]).matches) return 'escritorio'
  if (window.matchMedia(CONSULTAS[1]).matches) return 'tablet'
  return 'movil'
}

/** Móvil < 640, tablet 640–1023, escritorio ≥ 1024 (alineado con los puntos de corte del CSS). */
export function useModoPantalla(): ModoPantalla {
  return useSyncExternalStore(suscribir, leer, () => 'escritorio')
}
