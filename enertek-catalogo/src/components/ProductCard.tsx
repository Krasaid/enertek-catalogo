import { Link } from 'react-router-dom'
import type { Producto } from '../catalogo/CatalogoContext'
import { categoriaPorNombre } from '../catalogo/derivados'
import { urlWhatsApp } from '../cotizacion/mensaje'
import { Badge } from './Badge'

interface Props {
  producto: Producto
  cantidad: number
  onAgregar: (p: Producto) => void
  onCambiar: (id: string, cantidad: number) => void
  prioridad?: boolean
}

export function ProductCard({ producto: p, cantidad, onAgregar, onCambiar, prioridad = false }: Props) {
  const agregado = cantidad > 0
  const agotado = p.disponibilidad === 'agotado'
  const formato = categoriaPorNombre(p.categoria)?.slug === 'baterias'
    ? p.nombre.match(/\b(AAA|AA|C|D|9V)\b/i)?.[1]?.toUpperCase()
    : undefined
  const ruta = `/producto/${encodeURIComponent(p.id)}`

  return (
    <article className={`tarjeta${agregado ? ' tarjeta--agregada' : ''}`}>
      <Link to={ruta} className="tarjeta__media" aria-label={`Ver detalle de ${p.nombre}`}>
        {p.imagen ? (
          <img src={p.imagen} alt={p.nombre} loading={prioridad ? 'eager' : 'lazy'}
            fetchPriority={prioridad ? 'high' : 'auto'} decoding="async" width={400} height={400} />
        ) : (
          <span className="tarjeta__vacio">{p.marca || p.categoria}</span>
        )}
        {p.destacado && <Badge>Destacado</Badge>}
        {agotado && <span className="tarjeta__estado">Agotado</span>}
        {p.disponibilidad === 'pocas_unidades' && <span className="tarjeta__estado">Pocas unidades</span>}
        {formato && <span className="tarjeta__formato">{formato}</span>}
      </Link>

      <div className="tarjeta__cuerpo">
        <h3 className="tarjeta__nombre"><Link to={ruta} className="tarjeta__nombre-btn">{p.nombre}</Link></h3>
        <p className="tarjeta__sec">{[p.marca, `Cód. ${p.id}`].filter(Boolean).join(' · ')}</p>
        {p.conectores.length > 0 && <span className="tarjeta__chip">{p.conectores[0]}</span>}
      </div>

      <div className="tarjeta__accion">
        {agotado ? (
          <a className="btn btn--oscuro btn--bloque"
            href={urlWhatsApp(`Hola, quiero consultar disponibilidad de ${p.nombre} (Cód. ${p.id})`)}
            target="_blank" rel="noopener noreferrer">Consultar disponibilidad</a>
        ) : !agregado ? (
          <button type="button" className="btn btn--oscuro btn--bloque tarjeta__agregar"
            aria-label={`Agregar ${p.nombre} a la cotización`} onClick={() => onAgregar(p)}>
            <span aria-hidden="true">+</span> Agregar
          </button>
        ) : (
          <div className="stepper" role="group" aria-label={`Cantidad de ${p.nombre} en la cotización`}>
            <button type="button" aria-label={`Quitar uno de ${p.nombre}`} onClick={() => onCambiar(p.id, cantidad - 1)}>−</button>
            <output>{cantidad}</output>
            <button type="button" aria-label={`Agregar uno de ${p.nombre}`} onClick={() => onCambiar(p.id, cantidad + 1)}>+</button>
          </div>
        )}
      </div>
    </article>
  )
}
