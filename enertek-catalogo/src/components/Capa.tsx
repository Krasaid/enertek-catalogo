import { useEffect, useId, useRef, type KeyboardEvent, type ReactNode } from 'react'
import { useCapaConHistorial } from '../hooks/useCapaConHistorial'
import { esCapaSuperior, registrarCapa } from './pilaCapas'

const FOCUSABLES = 'button:not([disabled]), textarea, input, select, a[href], [tabindex]:not([tabindex="-1"])'

interface Props {
  titulo: string
  variante: 'hoja' | 'modal' | 'drawer'
  onCerrar: () => void
  /** Si es true, la capa no agrega entrada al historial (la URL ya la representa). */
  sinHistorial?: boolean
  pie?: ReactNode
  children: ReactNode
}

/**
 * Capa modal reutilizable (drawer de cotización, bottom sheet de filtros, modal de detalle):
 * fondo oscuro, clic fuera, Escape (solo la de arriba), scroll de fondo bloqueado compatible con iOS,
 * foco atrapado y devuelto, y botón atrás. Se monta solo mientras está abierta.
 */
export function Capa({ titulo, variante, onCerrar, sinHistorial, pie, children }: Props) {
  const panelRef = useRef<HTMLDivElement>(null)
  const tituloRef = useRef<HTMLHeadingElement>(null)
  const idCapa = useRef(0)
  const idTitulo = useId()

  useCapaConHistorial(!sinHistorial, onCerrar)

  useEffect(() => {
    const abridor = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const capa = registrarCapa()
    idCapa.current = capa.id
    tituloRef.current?.focus()
    return () => {
      capa.liberar()
      // Si el elemento que abrió la capa ya no existe, el foco cae en "Cotizar" del header
      if (abridor?.isConnected) abridor.focus()
      else document.getElementById('boton-cotizar')?.focus()
    }
  }, [])

  useEffect(() => {
    const alTeclear = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape' && esCapaSuperior(idCapa.current)) onCerrar()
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
      <div ref={panelRef} className="capa__panel" role="dialog" aria-modal="true" aria-labelledby={idTitulo}>
        <header className="capa__cabecera">
          <h2 id={idTitulo} className="capa__titulo" ref={tituloRef} tabIndex={-1}>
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
