import { useMemo } from 'react'
import type { Producto } from '../catalogo/CatalogoContext'
import { CATEGORIAS, conectoresDe, conteoPorCategoria, marcasDe, normalizar } from '../catalogo/derivados'
import { filtrarProductos, type Filtros } from '../catalogo/filtros'
import { nombreConector } from './nombreConector'

interface Props {
  productos: Producto[]
  filtros: Filtros
  onCategorias: (v: string[]) => void
  onMarcas: (v: string[]) => void
  onConectores: (v: string[]) => void
}

const igual = (a: string, b: string) => normalizar(a) === normalizar(b)
const alternar = (lista: string[], valor: string) => lista.some((x) => igual(x, valor)) ? lista.filter((x) => !igual(x, valor)) : [...lista, valor]

function Chip({ activo, texto, conteo, onClick }: { activo: boolean; texto: string; conteo: number; onClick: () => void }) {
  return <button type="button" className={`chip${activo ? ' chip--activo' : ''}`} aria-pressed={activo} onClick={onClick}>{texto} <span className="chip__conteo">{conteo}</span></button>
}

export function PanelFiltros({ productos, filtros, onCategorias, onMarcas, onConectores }: Props) {
  const categorias = useMemo(() => conteoPorCategoria(filtrarProductos(productos, { ...filtros, categorias: [] })), [productos, filtros])
  const marcas = useMemo(() => marcasDe(filtrarProductos(productos, { ...filtros, marcas: [] })), [productos, filtros])
  const conectores = useMemo(() => conectoresDe(filtrarProductos(productos, { ...filtros, conectores: [] })), [productos, filtros])
  const mostrarConectores = productos.filter((p) => p.conectores.length > 0).length >= 2
  return <div className="filtros">
    <section className="filtros__grupo" aria-labelledby="f-categoria"><h2 id="f-categoria" className="etiqueta">Categoría</h2><div className="filtros__chips">
      {CATEGORIAS.filter((c) => (categorias[c.slug] ?? 0) > 0).map((c) => <Chip key={c.slug} texto={c.nombre} conteo={categorias[c.slug]} activo={filtros.categorias.includes(c.slug)} onClick={() => onCategorias(alternar(filtros.categorias, c.slug))} />)}
    </div></section>
    {marcas.length > 0 && <section className="filtros__grupo" aria-labelledby="f-marca"><h2 id="f-marca" className="etiqueta">Marca</h2><div className="filtros__chips">
      {marcas.map((m) => <Chip key={m.nombre} texto={m.nombre} conteo={m.conteo} activo={filtros.marcas.some((x) => igual(x, m.nombre))} onClick={() => onMarcas(alternar(filtros.marcas, m.nombre))} />)}
    </div></section>}
    {mostrarConectores && conectores.length > 0 && <section className="filtros__grupo" aria-labelledby="f-conector"><h2 id="f-conector" className="etiqueta">Tipo de conector</h2><div className="filtros__chips">
      {conectores.map((c) => <Chip key={c.nombre} texto={nombreConector(c.nombre)} conteo={c.conteo} activo={filtros.conectores.some((x) => igual(x, c.nombre))} onClick={() => onConectores(alternar(filtros.conectores, c.nombre))} />)}
    </div></section>}
  </div>
}
