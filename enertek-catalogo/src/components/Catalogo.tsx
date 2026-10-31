import { useMemo, useState } from 'react'
import { useCatalogo } from '../catalogo/CatalogoContext'
import { sinonimosDe } from '../catalogo/busqueda'
import { categoriaPorSlug } from '../catalogo/derivados'
import { filtrarProductos } from '../catalogo/filtros'
import { useCotizacion } from '../cotizacion/CotizacionContext'
import { mensajeBusqueda, urlWhatsApp } from '../cotizacion/mensaje'
import { useFiltrosCatalogo } from '../hooks/useFiltrosCatalogo'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { Capa } from './Capa'
import { PanelFiltros } from './PanelFiltros'
import { nombreConector } from './nombreConector'
import { ProductCard } from './ProductCard'
import { TarjetaEsqueleto } from './TarjetaEsqueleto'

const POR_PAGINA = 24

export function Catalogo() {
  const { productos, estado, desactualizado, reintentar } = useCatalogo()
  const { agregar, cambiarCantidad, cantidadDe } = useCotizacion()
  const { filtros, activos, setCategorias, setMarcas, setConectores, setQ, setOrden, limpiar } = useFiltrosCatalogo()
  const escritorio = useMediaQuery('(min-width: 900px)')
  const [hojaAbierta, setHojaAbierta] = useState(false)
  const [visibles, setVisibles] = useState(POR_PAGINA)
  const [firmaVista, setFirmaVista] = useState(JSON.stringify(filtros))
  const firma = JSON.stringify(filtros)
  if (firma !== firmaVista) { setFirmaVista(firma); setVisibles(POR_PAGINA) }
  const resultado = useMemo(() => filtrarProductos(productos, filtros), [productos, filtros])
  const sinonimos = sinonimosDe(filtros.q)
  const textoConteo = `${resultado.length} ${resultado.length === 1 ? 'producto' : 'productos'}`
  const mostrados = resultado.slice(0, visibles)
  const chips = [
    ...filtros.categorias.map((v) => ({ clave: `cat-${v}`, texto: categoriaPorSlug(v)?.nombre ?? v, quitar: () => setCategorias(filtros.categorias.filter((x) => x !== v)) })),
    ...filtros.marcas.map((v) => ({ clave: `marca-${v}`, texto: v, quitar: () => setMarcas(filtros.marcas.filter((x) => x !== v)) })),
    ...filtros.conectores.map((v) => ({ clave: `con-${v}`, texto: nombreConector(v), quitar: () => setConectores(filtros.conectores.filter((x) => x !== v)) })),
    ...(filtros.q ? [{ clave: 'q', texto: `“${filtros.q}”`, quitar: () => setQ('') }] : []),
  ]
  const panel = <PanelFiltros productos={productos} filtros={filtros} onCategorias={setCategorias} onMarcas={setMarcas} onConectores={setConectores} />

  if (estado === 'cargando') return <div className="grilla" aria-busy="true" aria-label="Cargando productos">{Array.from({ length: 8 }, (_, i) => <TarjetaEsqueleto key={i} />)}</div>
  if (estado === 'error') return <div className="catalogo__vacio" role="alert"><p>No pudimos cargar los productos. Revisa tu conexión e inténtalo de nuevo.</p><button type="button" className="btn btn--oscuro" onClick={reintentar}>Reintentar</button></div>

  return <div className="catalogo-layout">
    {escritorio && <aside className="catalogo-layout__lateral" aria-label="Filtros de productos">{panel}</aside>}
    <div className="catalogo">
      <div className="catalogo__herramientas">
        {!escritorio && <button type="button" className="btn btn--secundario" aria-haspopup="dialog" onClick={() => setHojaAbierta(true)}>Filtrar{chips.length ? ` (${chips.length})` : ''}</button>}
        <label className="catalogo__orden">Ordenar <select value={filtros.orden} onChange={(e) => setOrden(e.target.value as typeof filtros.orden)}><option value="destacados">Destacados</option><option value="nombre">Nombre A–Z</option></select></label>
      </div>
      <div className="catalogo__activos"><p className="catalogo__conteo" aria-live="polite">{textoConteo}</p>{chips.map((c) => <button key={c.clave} type="button" className="chip chip--quitar" onClick={c.quitar} aria-label={`Quitar filtro ${c.texto}`}>{c.texto} <span aria-hidden="true">×</span></button>)}{activos && <button type="button" className="btn btn--discreto" onClick={limpiar}>Limpiar filtros</button>}</div>
      {sinonimos.length > 0 && <p className="catalogo__sinonimos">Buscando también: {sinonimos.join(', ')}</p>}
      {desactualizado && <div className="aviso-red" role="status"><p>No pudimos actualizar los productos. Mostramos la última versión guardada.</p><button type="button" className="btn btn--secundario" onClick={reintentar}>Reintentar</button></div>}
      {resultado.length === 0 ? <div className="catalogo__vacio"><p>No encontramos productos con esos filtros. Escríbenos y lo buscamos por ti.</p><div className="catalogo__vacio-acciones"><a className="btn btn--primario" href={urlWhatsApp(mensajeBusqueda(filtros.q))} target="_blank" rel="noopener noreferrer">Escribir por WhatsApp</a>{activos && <button type="button" className="btn btn--secundario" onClick={limpiar}>Limpiar filtros</button>}</div></div>
        : <div className="grilla">{mostrados.map((p) => <ProductCard key={p.id} producto={p} cantidad={cantidadDe(p.id)} onAgregar={agregar} onCambiar={cambiarCantidad} />)}</div>}
      {resultado.length > mostrados.length && <div className="catalogo__mas"><button type="button" className="btn btn--secundario" onClick={() => setVisibles((v) => v + POR_PAGINA)}>Cargar más</button></div>}
    </div>
    {hojaAbierta && !escritorio && <Capa titulo="Filtros" variante="hoja" onCerrar={() => setHojaAbierta(false)} pie={<button type="button" className="btn btn--primario btn--bloque" onClick={() => setHojaAbierta(false)}>Ver {textoConteo}</button>}>{panel}</Capa>}
  </div>
}
