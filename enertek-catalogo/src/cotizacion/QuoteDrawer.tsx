import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCatalogo } from '../catalogo/CatalogoContext'
import { useCotizacion } from './CotizacionContext'
import { useCapaConHistorial } from '../hooks/useCapaConHistorial'
import { MAX_URL, construirMensaje, urlChatVacio, urlWhatsApp } from './mensaje'

const FOCUSABLES = 'button:not([disabled]), textarea, input, a[href], [tabindex]:not([tabindex="-1"])'

const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`

function copiarTexto(texto: string): Promise<boolean> {
  const respaldo = () => {
    const ta = document.createElement('textarea')
    ta.value = texto
    ta.setAttribute('readonly', '')
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    let ok = false
    try {
      ok = document.execCommand('copy')
    } catch {
      ok = false
    }
    ta.remove()
    return ok
  }
  if (navigator.clipboard?.writeText) {
    return navigator.clipboard.writeText(texto).then(() => true, () => respaldo())
  }
  return Promise.resolve(respaldo())
}

function Panel() {
  const {
    items, nombreCliente, notas, totalItems,
    cambiarCantidad, quitar, vaciar, setNombreCliente, setNotas, cerrarDrawer,
  } = useCotizacion()
  const { productos, estado } = useCatalogo()
  const navigate = useNavigate()

  useCapaConHistorial(true, cerrarDrawer)

  const panelRef = useRef<HTMLDivElement>(null)
  const tituloRef = useRef<HTMLHeadingElement>(null)
  const [confirmandoVaciar, setConfirmandoVaciar] = useState(false)
  const [listaLarga, setListaLarga] = useState(false)
  const [copiado, setCopiado] = useState(false)

  const enCatalogo = useMemo(() => new Set(productos.map((p) => p.id)), [productos])

  // Foco al título, scroll del body bloqueado, foco de vuelta al botón que abrió
  useEffect(() => {
    const abridor = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    tituloRef.current?.focus()
    return () => {
      document.body.style.overflow = overflow
      // Si el botón que abrió el drawer ya no existe, el foco cae en "Cotizar" del header
      if (abridor?.isConnected) abridor.focus()
      else document.getElementById('boton-cotizar')?.focus()
    }
  }, [])

  useEffect(() => {
    const alTeclear = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') cerrarDrawer()
    }
    document.addEventListener('keydown', alTeclear)
    return () => document.removeEventListener('keydown', alTeclear)
  }, [cerrarDrawer])

  // Tab queda atrapado dentro del diálogo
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

  const mensaje = construirMensaje(items, nombreCliente, notas)

  const enviar = () => {
    const url = urlWhatsApp(mensaje)
    if (url.length > MAX_URL) {
      setListaLarga(true)
      return
    }
    window.open(url, '_blank', 'noopener')
  }

  const copiar = async () => {
    setCopiado(await copiarTexto(mensaje))
  }

  return (
    <div className="drawer" onKeyDown={atrapar}>
      <div className="drawer__fondo" onClick={cerrarDrawer} />
      <div
        ref={panelRef}
        className="drawer__panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-titulo"
      >
        <header className="drawer__cabecera">
          <h2 id="drawer-titulo" className="drawer__titulo" ref={tituloRef} tabIndex={-1}>
            Tu cotización
          </h2>
          <button type="button" className="drawer__cerrar" aria-label="Cerrar" onClick={cerrarDrawer}>
            ×
          </button>
        </header>

        {items.length === 0 ? (
          <div className="drawer__vacio">
            <p>Aún no hay productos. Agrégalos desde el catálogo.</p>
            <button
              type="button"
              className="btn btn--oscuro"
              onClick={() => {
                cerrarDrawer()
                navigate('/catalogo', { replace: true })
              }}
            >
              Ver catálogo
            </button>
          </div>
        ) : (
          <>
            <div className="drawer__cuerpo">
              <ul className="cot-lista">
                {items.map((it) => (
                  <li key={it.id} className="cot-item">
                    <div className="cot-item__info">
                      <span className="cot-item__nombre">{it.nombre}</span>
                      {it.marca && <span className="cot-item__marca">{it.marca}</span>}
                      <span className="etiqueta">Cód. {it.id}</span>
                      {estado === 'listo' && !enCatalogo.has(it.id) && (
                        <span className="cot-item__aviso">Ya no está en el catálogo</span>
                      )}
                    </div>
                    <div className="cot-item__acciones">
                      <div className="stepper" role="group" aria-label={`Cantidad de ${it.nombre}`}>
                        <button type="button" aria-label="Quitar uno" onClick={() => cambiarCantidad(it.id, it.cantidad - 1)}>−</button>
                        <output>{it.cantidad}</output>
                        <button type="button" aria-label="Agregar uno" onClick={() => cambiarCantidad(it.id, it.cantidad + 1)}>+</button>
                      </div>
                      <button type="button" className="cot-item__quitar" onClick={() => quitar(it.id)}>
                        Quitar
                      </button>
                    </div>
                  </li>
                ))}
              </ul>

              <label className="campo">
                <span className="etiqueta">Tu nombre (opcional)</span>
                <input
                  type="text"
                  maxLength={60}
                  value={nombreCliente}
                  onChange={(e) => setNombreCliente(e.target.value)}
                />
              </label>
              <label className="campo">
                <span className="etiqueta">Notas (opcional)</span>
                <textarea
                  rows={3}
                  maxLength={300}
                  value={notas}
                  onChange={(e) => setNotas(e.target.value)}
                />
              </label>
            </div>

            <footer className="drawer__pie">
              {listaLarga ? (
                <div className="aviso" role="alert">
                  <p>La lista es muy larga para enviarla directo.</p>
                  <div className="aviso__acciones">
                    <button type="button" className="btn btn--oscuro" onClick={copiar}>
                      Copiar lista
                    </button>
                    <button
                      type="button"
                      className="btn btn--secundario"
                      onClick={() => window.open(urlChatVacio(), '_blank', 'noopener')}
                    >
                      Abrir WhatsApp
                    </button>
                  </div>
                  <p className="aviso__estado" role="status">{copiado ? 'Lista copiada' : ''}</p>
                </div>
              ) : confirmandoVaciar ? (
                <div className="aviso" role="alert">
                  <p>¿Vaciar la lista?</p>
                  <div className="aviso__acciones">
                    <button
                      type="button"
                      className="btn btn--oscuro"
                      onClick={() => {
                        vaciar()
                        setConfirmandoVaciar(false)
                      }}
                    >
                      Sí, vaciar
                    </button>
                    <button type="button" className="btn btn--secundario" onClick={() => setConfirmandoVaciar(false)}>
                      Cancelar
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <p className="drawer__resumen">
                    {plural(items.length, 'producto', 'productos')} · {plural(totalItems, 'unidad', 'unidades')}
                  </p>
                  <button type="button" className="btn btn--primario btn--bloque" onClick={enviar}>
                    Enviar por WhatsApp
                  </button>
                  <button type="button" className="btn btn--secundario btn--bloque" onClick={() => setConfirmandoVaciar(true)}>
                    Vaciar
                  </button>
                </>
              )}
            </footer>
          </>
        )}
      </div>
    </div>
  )
}

export function QuoteDrawer() {
  const { drawerAbierto } = useCotizacion()
  return drawerAbierto ? <Panel /> : null
}
