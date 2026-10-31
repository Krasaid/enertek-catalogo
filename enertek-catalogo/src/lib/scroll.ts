/** Scroll a un elemento por id; suave salvo que el usuario prefiera menos movimiento (o se pida `suave = false`). */
export function desplazarA(id: string, suave = true) {
  const destino = document.getElementById(id)
  if (!destino) return
  const reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  destino.scrollIntoView({ behavior: suave && !reducido ? 'smooth' : 'auto', block: 'start' })
}
