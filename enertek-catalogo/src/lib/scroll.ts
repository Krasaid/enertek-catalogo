/** Scroll a un elemento por id; suave salvo que el usuario prefiera menos movimiento. */
export function desplazarA(id: string) {
  const destino = document.getElementById(id)
  if (!destino) return
  const reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  destino.scrollIntoView({ behavior: reducido ? 'auto' : 'smooth', block: 'start' })
}
