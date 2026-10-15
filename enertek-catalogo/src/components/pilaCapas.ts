// Estado compartido entre todas las capas abiertas (drawer, bottom sheet, modal de detalle).

const pila: number[] = []
let siguiente = 0

let guardado: { y: number; position: string; top: string; width: string; overflow: string } | null = null

function bloquearBody() {
  const b = document.body
  guardado = {
    y: window.scrollY,
    position: b.style.position,
    top: b.style.top,
    width: b.style.width,
    overflow: b.style.overflow,
  }
  // position: fixed es lo único que bloquea de verdad el scroll de fondo en Safari iOS
  b.style.position = 'fixed'
  b.style.top = `-${guardado.y}px`
  b.style.width = '100%'
  b.style.overflow = 'hidden'
}

function liberarBody() {
  if (!guardado) return
  const b = document.body
  const { y, position, top, width, overflow } = guardado
  guardado = null
  b.style.position = position
  b.style.top = top
  b.style.width = width
  b.style.overflow = overflow
  window.scrollTo(0, y)
}

/** Registra una capa abierta. El body se bloquea con la primera y se libera al cerrar la última. */
export function registrarCapa(): { id: number; liberar: () => void } {
  const id = ++siguiente
  if (pila.length === 0) bloquearBody()
  pila.push(id)
  return {
    id,
    liberar: () => {
      const i = pila.indexOf(id)
      if (i !== -1) pila.splice(i, 1)
      if (pila.length === 0) liberarBody()
    },
  }
}

/** Solo la capa de arriba responde a Escape. */
export const esCapaSuperior = (id: number) => pila[pila.length - 1] === id

/** Si hay una navegación mientras el body está bloqueado, al liberarlo se vuelve arriba y no a la posición vieja. */
export function reiniciarScrollGuardado() {
  if (guardado) guardado.y = 0
}
