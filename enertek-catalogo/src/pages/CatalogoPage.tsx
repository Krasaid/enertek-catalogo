import { useCallback, useMemo, useState } from 'react'
import { useLocation, useNavigate, useNavigationType, useSearchParams } from 'react-router-dom'
import { useCatalogo } from '../catalogo/CatalogoContext'
import { filtrarProductos } from '../catalogo/filtros'
import { useCotizacion } from '../cotizacion/CotizacionContext'
import { useFiltrosCatalogo } from '../hooks/useFiltrosCatalogo'
import { useModoPantalla } from '../hooks/useModoPantalla'
import { Capa } from '../components/Capa'
import { CajaBusqueda } from '../components/CajaBusqueda'
import { DetalleProducto } from '../components/DetalleProducto'
import { PanelFiltros } from '../components/PanelFiltros'
import { ProductCard } from '../components/ProductCard'
import { TarjetaEsqueleto } from '../components/TarjetaEsqueleto'
import { mensajeBusqueda, urlWhatsApp } from '../cotizacion/mensaje'

const POR_PAGINA = 24

export function CatalogoPage() {
  const { productos, estado, desactualizado, reintentar } = useCatalogo()
  const { agregar, cambiarCantidad, cantidadDe } = useCotizacion()
  const { filtros, activos, setQ, setCategorias, setMarcas, setConectores, limpiar } = useFiltrosCatalogo()
  const modo = useModoPantalla()

  // Detalle de producto en la URL (?p=ID): el botón atrás lo cierra de forma natural
  const location = useLocation()
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const idDetalle = params.get('p')
  const abrirDetalle = (id: string) => {
    const nuevo = new URLSearchParams(params)
    nuevo.set('p', id)
    setParams(nuevo, { state: { detalle: true } })
  }
  const cerrarDetalle = useCallback(() => {
    // Si el detalle se abrió desde el catálogo, se retrocede; si se entró directo, se quita `p` sin salir del sitio
    if (location.state?.detalle) navigate(-1)
    else
      setParams(
        (actual) => {
          const nuevo = new URLSearchParams(actual)
          nuevo.delete('p')
          return nuevo
        },
        { replace: true },
      )
  }, [location.state, navigate, setParams])
  const [hojaAbierta, setHojaAbierta] = useState(false)
  const [lateralAbierto, setLateralAbierto] = useState(true)
  const cerrarHoja = useCallback(() => setHojaAbierta(false), [])

  // El buscador se remonta cuando la URL cambia desde fuera (botón atrás, "Limpiar filtros")
  const tipoNavegacion = useNavigationType()
  const [claveVista, setClaveVista] = useState(location.key)
  const [reinicio, setReinicio] = useState(0)
  if (location.key !== claveVista) {
    setClaveVista(location.key)
    if (tipoNavegacion === 'POP') setReinicio((r) => r + 1)
  }

  // "Cargar más" vuelve a 24 cuando cambian los filtros
  const firma = JSON.stringify(filtros)
  const [firmaVista, setFirmaVista] = useState(firma)
  const [visibles, setVisibles] = useState(POR_PAGINA)
  if (firma !== firmaVista) {
    setFirmaVista(firma)
    setVisibles(POR_PAGINA)
  }

  const limpiarTodo = () => {
    setReinicio((r) => r + 1)
    limpiar()
  }

  const resultado = useMemo(() => filtrarProductos(productos, filtros), [productos, filtros])

  if (estado === 'cargando')
    return (
      <div className="grilla" aria-busy="true" aria-label="Cargando catálogo">
        {Array.from({ length: 8 }, (_, i) => (
          <TarjetaEsqueleto key={i} />
        ))}
      </div>
    )
  if (estado === 'error')
    return (
      <div className="catalogo__vacio" role="alert">
        <p>No pudimos cargar el catálogo. Revisa tu conexión e inténtalo de nuevo.</p>
        <button type="button" className="btn btn--oscuro" onClick={reintentar}>Reintentar</button>
      </div>
    )

  const mostrados = resultado.slice(0, visibles)
  const productoDetalle = idDetalle === null ? null : (productos.find((p) => p.id === idDetalle) ?? null)
  const nFiltros = filtros.categorias.length + filtros.marcas.length + filtros.conectores.length
  const textoConteo = `${resultado.length} ${resultado.length === 1 ? 'producto' : 'productos'}`
  const conLateral = modo === 'escritorio' && lateralAbierto

  const panel = (
    <PanelFiltros
      productos={productos}
      filtros={filtros}
      onCategorias={setCategorias}
      onMarcas={setMarcas}
      onConectores={setConectores}
    />
  )

  return (
    <div className="catalogo">
      <h1 className="solo-lectores">Catálogo de productos</h1>
      <div className="catalogo__barra">
        <CajaBusqueda key={reinicio} inicial={filtros.q} onBuscar={setQ} />
        <p className="catalogo__conteo" aria-live="polite">{textoConteo}</p>
        {modo === 'movil' && (
          <button type="button" className="btn btn--secundario" onClick={() => setHojaAbierta(true)}>
            Filtrar ({nFiltros})
          </button>
        )}
        {modo === 'escritorio' && (
          <button
            type="button"
            className="btn btn--secundario"
            aria-expanded={lateralAbierto}
            onClick={() => setLateralAbierto((v) => !v)}
          >
            {lateralAbierto ? 'Ocultar filtros' : 'Mostrar filtros'}
          </button>
        )}
        {activos && (
          <button
            type="button"
            className="btn btn--secundario"
            onClick={limpiarTodo}
          >
            Limpiar filtros
          </button>
        )}
      </div>

      {desactualizado && (
        <div className="aviso-red" role="status">
          <p>No pudimos actualizar el catálogo. Mostramos la última versión guardada.</p>
          <button type="button" className="btn btn--secundario" onClick={reintentar}>Reintentar</button>
        </div>
      )}

      {modo === 'tablet' && <div className="filtros-fila">{panel}</div>}

      <div className={conLateral ? 'catalogo__cuerpo catalogo__cuerpo--lateral' : 'catalogo__cuerpo'}>
        {conLateral && <aside className="filtros-lateral" aria-label="Filtros">{panel}</aside>}
        <div>
          {resultado.length === 0 && (
            <div className="catalogo__vacio">
              <p>No encontramos productos con esos filtros. Escríbenos y lo buscamos por ti.</p>
              <div className="catalogo__vacio-acciones">
                <a
                  className="btn btn--oscuro"
                  href={urlWhatsApp(mensajeBusqueda(filtros.q))}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Escribir por WhatsApp
                </a>
                {activos && (
                  <button type="button" className="btn btn--secundario" onClick={limpiarTodo}>
                    Limpiar filtros
                  </button>
                )}
              </div>
            </div>
          )}
          <div className="grilla">
            {mostrados.map((p) => (
              <ProductCard
                key={p.id}
                producto={p}
                cantidad={cantidadDe(p.id)}
                onAgregar={agregar}
                onCambiar={cambiarCantidad}
                onAbrir={abrirDetalle}
              />
            ))}
          </div>

          {resultado.length > mostrados.length && (
            <div className="catalogo__mas">
              <button type="button" className="btn btn--secundario" onClick={() => setVisibles((v) => v + POR_PAGINA)}>
                Cargar más
              </button>
            </div>
          )}
        </div>
      </div>

      {hojaAbierta && modo === 'movil' && (
        <Capa
          titulo="Filtros"
          variante="hoja"
          onCerrar={cerrarHoja}
          pie={
            <button type="button" className="btn btn--oscuro btn--bloque" onClick={cerrarHoja}>
              Ver {textoConteo}
            </button>
          }
        >
          {panel}
        </Capa>
      )}

      {idDetalle !== null && (
        <DetalleProducto
          producto={productoDetalle}
          cantidad={productoDetalle ? cantidadDe(productoDetalle.id) : 0}
          onAgregar={agregar}
          onCambiar={cambiarCantidad}
          onCerrar={cerrarDetalle}
        />
      )}
    </div>
  )
}
