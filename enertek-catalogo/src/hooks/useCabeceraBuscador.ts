import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'
import { flushSync } from 'react-dom'

/** Se compacta al bajar de aquí y vuelve a la versión completa solo cerca del inicio (histéresis: sin parpadeos). */
const COMPACTA_DESDE = 80
const COMPLETA_HASTA = 24
/** Cuánto hay que desplazarse para cerrar un buscador abierto que ya no se está usando. */
const DESPLAZAMIENTO_CIERRE = 40

/**
 * Estado del buscador del encabezado en móvil: completo al inicio de la página y, al bajar, compacto con un botón
 * de lupa. El campo siempre sigue montado (conserva el texto) y nunca se oculta mientras tiene el foco o está abierto.
 */
export function useCabeceraBuscador(campo: RefObject<HTMLInputElement | null>) {
  const [compacta, setCompacta] = useState(() => window.scrollY > COMPACTA_DESDE)
  const [abierto, setAbierto] = useState(false)
  const [enfocado, setEnfocado] = useState(false)
  const yAlAbrir = useRef(0)

  useEffect(() => {
    let cuadro = 0
    const evaluar = () => {
      cuadro = 0
      // Con una capa abierta el body está fijo y scrollY vale 0: no es un desplazamiento real
      if (document.body.style.position === 'fixed') return
      const y = window.scrollY
      setCompacta((antes) => (antes ? y >= COMPLETA_HASTA : y > COMPACTA_DESDE))
      setAbierto((antes) => {
        if (!antes) return antes
        if (y < COMPLETA_HASTA) return false
        const enUso = document.activeElement === campo.current
        return !enUso && Math.abs(y - yAlAbrir.current) > DESPLAZAMIENTO_CIERRE ? false : antes
      })
    }
    const alDesplazar = () => {
      if (!cuadro) cuadro = requestAnimationFrame(evaluar)
    }
    window.addEventListener('scroll', alDesplazar, { passive: true })
    evaluar()
    return () => {
      window.removeEventListener('scroll', alDesplazar)
      cancelAnimationFrame(cuadro)
    }
  }, [campo])

  const buscadorVisible = !compacta || abierto || enfocado

  const cerrar = useCallback(() => {
    setAbierto(false)
    campo.current?.blur()
  }, [campo])

  /** Lupa: si el buscador está a la vista lo cierra; si no, lo abre y enfoca el campo. */
  const alternar = () => {
    if (buscadorVisible) {
      cerrar()
      return
    }
    // El foco se pide dentro del mismo gesto para que el teclado se abra en iOS
    flushSync(() => setAbierto(true))
    yAlAbrir.current = window.scrollY
    campo.current?.focus()
  }

  const propsEnfoque = {
    onFocus: () => setEnfocado(true),
    onBlur: () => setEnfocado(false),
  }

  return { compacta, buscadorVisible, alternar, cerrar, propsEnfoque }
}
