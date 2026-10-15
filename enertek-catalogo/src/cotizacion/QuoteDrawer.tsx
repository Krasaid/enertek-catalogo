import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCatalogo } from '../catalogo/CatalogoContext'
import { Capa } from '../components/Capa'
import { useCotizacion } from './CotizacionContext'
import { MAX_URL, construirMensaje, urlChatVacio, urlWhatsApp } from './mensaje'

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

  const [confirmandoVaciar, setConfirmandoVaciar] = useState(false)
  const [listaLarga, setListaLarga] = useState(false)
  const [copiado, setCopiado] = useState(false)

  const enCatalogo = useMemo(() => new Set(productos.map((p) => p.id)), [productos])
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

  const pie =
    items.length === 0 ? undefined : listaLarga ? (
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
    )

  return (
    <Capa titulo="Tu cotización" variante="drawer" onCerrar={cerrarDrawer} pie={pie}>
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
        </>
      )}
    </Capa>
  )
}

export function QuoteDrawer() {
  const { drawerAbierto } = useCotizacion()
  return drawerAbierto ? <Panel /> : null
}
