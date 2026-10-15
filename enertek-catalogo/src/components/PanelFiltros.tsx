import { useMemo } from 'react'
import type { Producto } from '../catalogo/CatalogoContext'
import { conectoresDe, marcasDe, normalizar } from '../catalogo/derivados'
import { conectorVisible, type Filtros } from '../catalogo/filtros'

interface Props {
  productos: Producto[]
  filtros: Filtros
  onMarcas: (v: string[]) => void
  onConectores: (v: string[]) => void
}

function alternar(lista: string[], valor: string, igual: (a: string, b: string) => boolean = (a, b) => a === b) {
  return lista.some((x) => igual(x, valor)) ? lista.filter((x) => !igual(x, valor)) : [...lista, valor]
}

const mismaClave = (a: string, b: string) => normalizar(a) === normalizar(b)

function Chip({ activo, texto, conteo, onClick }: { activo: boolean; texto: string; conteo: number; onClick: () => void }) {
  return (
    <button type="button" className={`chip${activo ? ' chip--activo' : ''}`} aria-pressed={activo} onClick={onClick}>
      {texto} <span className="chip__conteo">{conteo}</span>
    </button>
  )
}

/** Chips de Marca y Conector (la categoría se elige en la barra de categorías). Se aplican al momento. */
export function PanelFiltros({ productos, filtros, onMarcas, onConectores }: Props) {
  const marcas = useMemo(() => marcasDe(productos), [productos])
  const conectores = useMemo(() => conectoresDe(productos), [productos])

  return (
    <div className="filtros">
      {marcas.length > 0 && (
        <section className="filtros__grupo" aria-labelledby="f-marca">
          <h3 id="f-marca" className="etiqueta">Marca</h3>
          <div className="filtros__chips">
            {marcas.map((m) => (
              <Chip
                key={m.nombre}
                texto={m.nombre}
                conteo={m.conteo}
                activo={filtros.marcas.some((x) => mismaClave(x, m.nombre))}
                onClick={() => onMarcas(alternar(filtros.marcas, m.nombre, mismaClave))}
              />
            ))}
          </div>
        </section>
      )}

      {conectorVisible(filtros.categorias) && conectores.length > 0 && (
        <section className="filtros__grupo" aria-labelledby="f-conector">
          <h3 id="f-conector" className="etiqueta">Conector</h3>
          <div className="filtros__chips">
            {conectores.map((c) => (
              <Chip
                key={c.nombre}
                texto={c.nombre}
                conteo={c.conteo}
                activo={filtros.conectores.some((x) => mismaClave(x, c.nombre))}
                onClick={() => onConectores(alternar(filtros.conectores, c.nombre, mismaClave))}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
