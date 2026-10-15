import { useEffect, useRef, type KeyboardEvent, type ReactNode } from 'react'
import { useCapaConHistorial } from '../hooks/useCapaConHistorial'

const FOCUSABLES = 'button:not([disabled]), textarea, input, select, a[href], [tabindex]:not([tabindex="-1"])'

interface Props {
  titulo: string
  variante: 'hoja' | 'modal'
  onCerrar: () => void
  /** Si es true, la capa no agrega entrada al historial (la URL ya la representa). */
  sinHistorial?: boolean
  pie?: ReactNode
  children: ReactNode
}

/**
 * Capa modal reutilizable (bottom sheet de filtros, modal de detalle): fondo oscuro, clic fuera,
 * Escape, scroll bloqueado, foco atrapado y devuelto, botón atrás. Se monta solo mientras está abierta.
 */
export function Capa({ titulo, variante, onCerrar, sinHistorial, pie, children }: Props) {
  const panelRef = useRef<HTMLDivElement>(null)
  const tituloRef = useRef<HTMLHeadingElement>(null)

  useCapaConHistorial(!sinHistorial, onCerrar)

  useEffect(() => {
    const abridor = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    tituloRef.current?.focus()
    return () => {
      document.body.style.overflow = overflow
      if (abridor?.isConnected) abridor.focus()
    }
  }, [])

  useEffect(() => {
    const alTeclear = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') onCerrar()
    }
    document.addEventListener('keydown', alTeclear)
    return () => document.removeEventListener('keydown', alTeclear)
  }, [onCerrar])

  const atrapar = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'Tab' || !panelRef.current) return
    const lista = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLES))
    if (!lista.length) return
    const primero = lista[0]
    const ultimo = lista[lista.length - 1]
    const activo = document.activeElement
    if (e.shiftKey && (activo === primero || activo === tituloRef.current)) {
      e.preventDefault()
      ultimo.focus()
    } else if (!e.shiftKey && activo === ultimo) {
      e.preventDefault()
      primero.focus()
    }
  }

  return (
    <div className={`capa capa--${variante}`} onKeyDown={atrapar}>
      <div className="capa__fondo" onClick={onCerrar} />
      <div ref={panelRef} className="capa__panel" role="dialog" aria-modal="true" aria-labelledby="capa-titulo">
        <header className="capa__cabecera">
          <h2 id="capa-titulo" className="capa__titulo" ref={tituloRef} tabIndex={-1}>
            {titulo}
          </h2>
          <button type="button" className="drawer__cerrar" aria-label="Cerrar" onClick={onCerrar}>
            ×
          </button>
        </header>
        <div className="capa__cuerpo">{children}</div>
        {pie && <footer className="capa__pie">{pie}</footer>}
      </div>
    </div>
  )
}
