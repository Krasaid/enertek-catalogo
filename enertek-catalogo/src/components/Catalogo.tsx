import { useCallback, useMemo, useState } from 'react'
import { useCatalogo } from '../catalogo/CatalogoContext'
import { marcasDe } from '../catalogo/derivados'
import { conectorVisible, filtrarProductos } from '../catalogo/filtros'
import { useCotizacion } from '../cotizacion/CotizacionContext'
import { mensajeBusqueda, urlWhatsApp } from '../cotizacion/mensaje'
import { useDetalleProducto } from '../hooks/useDetalleProducto'
import { useFiltrosCatalogo } from '../hooks/useFiltrosCatalogo'
import { useModoPantalla } from '../hooks/useModoPantalla'
import { Capa } from './Capa'
import { DetalleProducto } from './DetalleProducto'
import { PanelFiltros } from './PanelFiltros'
import { ProductCard } from './ProductCard'
import { TarjetaEsqueleto } from './TarjetaEsqueleto'

const POR_PAGINA = 24

/**
 * "Nuestros productos": filtros en la URL (la búsqueda está en el encabezado y la categoría en la barra
 * de categorías), cuadrícula uniforme, "Cargar más", estados y modal de detalle.
 */
export function Catalogo() {
  const { productos, estado, desactualizado, reintentar } = useCatalogo()
  const { agregar, cambiarCantidad, cantidadDe } = useCotizacion()
  const { filtros, activos, setMarcas, setConectores, limpiar } = useFiltrosCatalogo()
  const modo = useModoPantalla()
  const [hojaAbierta, setHojaAbierta] = useState(false)
  const cerrarHoja = useCallback(() => setHojaAbierta(false), [])
  const detalle = useDetalleProducto()

  // "Cargar más" vuelve a 24 cuando cambian los filtros
  const firma = JSON.stringify(filtros)
  const [firmaVista, setFirmaVista] = useState(firma)
  const [visibles, setVisibles] = useState(POR_PAGINA)
  if (firma !== firmaVista) {
    setFirmaVista(firma)
    setVisibles(POR_PAGINA)
  }

  const resultado = useMemo(() => filtrarProductos(productos, filtros), [productos, filtros])
  const hayMarcas = useMemo(() => marcasDe(productos).length > 1, [productos])

  const encabezado = (conteo?: string) => (
    <div className="catalogo__cabecera">
      <h2 className="seccion__titulo">Nuestros productos</h2>
      {conteo && <p className="catalogo__conteo" aria-live="polite">{conteo}</p>}
    </div>
  )

  if (estado === 'cargando')
    return (
      <div className="catalogo" aria-busy="true">
        {encabezado()}
        <div className="grilla" aria-label="Cargando productos">
          {Array.from({ length: 8 }, (_, i) => (
            <TarjetaEsqueleto key={i} />
          ))}
        </div>
      </div>
    )
  if (estado === 'error')
    return (
      <div className="catalogo">
        {encabezado()}
        <div className="catalogo__vacio" role="alert">
          <p>No pudimos cargar los productos. Revisa tu conexión e inténtalo de nuevo.</p>
          <button type="button" className="btn btn--oscuro" onClick={reintentar}>Reintentar</button>
        </div>
      </div>
    )

  const mostrados = resultado.slice(0, visibles)
  const productoDetalle = detalle.id === null ? null : (productos.find((p) => p.id === detalle.id) ?? null)
  const hayFiltros = hayMarcas || conectorVisible(filtros.categorias)
  const nFiltros = filtros.marcas.length + filtros.conectores.length
  const textoConteo = `${resultado.length} ${resultado.length === 1 ? 'producto' : 'productos'}`

  const panel = (
    <PanelFiltros productos={productos} filtros={filtros} onMarcas={setMarcas} onConectores={setConectores} />
  )

  return (
    <div className="catalogo">
      {encabezado(textoConteo)}

      {(hayFiltros || activos) && (
        <div className="catalogo__filtros">
          {modo === 'movil' && hayFiltros && (
            <button type="button" className="btn btn--secundario" aria-haspopup="dialog" onClick={() => setHojaAbierta(true)}>
              Filtrar{nFiltros > 0 ? ` (${nFiltros})` : ''}
            </button>
          )}
          {modo !== 'movil' && hayFiltros && <div className="catalogo__panel">{panel}</div>}
          {activos && (
            <button type="button" className="btn btn--discreto" onClick={limpiar}>
              Limpiar filtros
            </button>
          )}
        </div>
      )}

      {desactualizado && (
        <div className="aviso-red" role="status">
          <p>No pudimos actualizar los productos. Mostramos la última versión guardada.</p>
          <button type="button" className="btn btn--secundario" onClick={reintentar}>Reintentar</button>
        </div>
      )}

      {resultado.length === 0 ? (
        <div className="catalogo__vacio">
          <p>No encontramos productos con esos filtros. Escríbenos y lo buscamos por ti.</p>
          <div className="catalogo__vacio-acciones">
            <a
              className="btn btn--primario"
              href={urlWhatsApp(mensajeBusqueda(filtros.q))}
              target="_blank"
              rel="noopener noreferrer"
            >
              Escribir por WhatsApp
            </a>
            {activos && (
              <button type="button" className="btn btn--secundario" onClick={limpiar}>
                Limpiar filtros
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="grilla">
          {mostrados.map((p) => (
            <ProductCard
              key={p.id}
              producto={p}
              cantidad={cantidadDe(p.id)}
              onAgregar={agregar}
              onCambiar={cambiarCantidad}
              onAbrir={detalle.abrir}
            />
          ))}
        </div>
      )}

      {resultado.length > mostrados.length && (
        <div className="catalogo__mas">
          <button type="button" className="btn btn--secundario" onClick={() => setVisibles((v) => v + POR_PAGINA)}>
            Cargar más
          </button>
        </div>
      )}

      {hojaAbierta && modo === 'movil' && (
        <Capa
          titulo="Filtros"
          variante="hoja"
          onCerrar={cerrarHoja}
          pie={
            <button type="button" className="btn btn--primario btn--bloque" onClick={cerrarHoja}>
              Ver {textoConteo}
            </button>
          }
        >
          {panel}
        </Capa>
      )}

      {detalle.id !== null && (
        <DetalleProducto
          producto={productoDetalle}
          cantidad={productoDetalle ? cantidadDe(productoDetalle.id) : 0}
          onAgregar={agregar}
          onCambiar={cambiarCantidad}
          onCerrar={detalle.cerrar}
        />
      )}
    </div>
  )
}
