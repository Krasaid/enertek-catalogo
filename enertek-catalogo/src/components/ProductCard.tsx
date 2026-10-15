import type { Producto } from '../catalogo/CatalogoContext'
import { Badge } from './Badge'

interface Props {
  producto: Producto
  cantidad: number
  onAgregar: (p: Producto) => void
  onCambiar: (id: string, cantidad: number) => void
  onAbrir: (id: string) => void
  /** Imagen above-the-fold: se carga sin lazy y con prioridad alta. */
  prioridad?: boolean
}

export function ProductCard({ producto: p, cantidad, onAgregar, onCambiar, onAbrir, prioridad = false }: Props) {
  const disponible = p.disponibilidad === 'disponible'

  return (
    <article className="tarjeta">
      <button
        type="button"
        className="tarjeta__media"
        onClick={() => onAbrir(p.id)}
        aria-label={`Ver detalle de ${p.nombre}`}
      >
        {p.imagen ? (
          <img
            src={p.imagen}
            alt={p.nombre}
            loading={prioridad ? 'eager' : 'lazy'}
            fetchPriority={prioridad ? 'high' : 'auto'}
            decoding="async"
            width={400}
            height={400}
          />
        ) : (
          <span className="tarjeta__vacio">{p.marca || p.categoria}</span>
        )}
        {p.destacado && <Badge>Destacado</Badge>}
      </button>

      <div className="tarjeta__cuerpo">
        <div className="tarjeta__meta">
          <span className="etiqueta">{p.categoria}</span>
          <span className="etiqueta">{p.id}</span>
        </div>
        <h3 className="tarjeta__nombre">
          <button type="button" className="tarjeta__nombre-btn" onClick={() => onAbrir(p.id)}>
            {p.nombre}
          </button>
        </h3>
        {p.marca && <span className="tarjeta__marca">{p.marca}</span>}
        <span className={`tarjeta__disp ${disponible ? '' : 'tarjeta__disp--consultar'}`}>
          {disponible ? 'Disponible' : 'Consultar disponibilidad'}
        </span>
      </div>

      <div className="tarjeta__accion">
        {cantidad === 0 ? (
          <button type="button" className="btn btn--oscuro btn--bloque" onClick={() => onAgregar(p)}>
            Agregar a cotización
          </button>
        ) : (
          <div className="stepper" role="group" aria-label={`Cantidad de ${p.nombre}`}>
            <button type="button" aria-label="Quitar uno" onClick={() => onCambiar(p.id, cantidad - 1)}>−</button>
            <output>{cantidad}</output>
            <button type="button" aria-label="Agregar uno" onClick={() => onCambiar(p.id, cantidad + 1)}>+</button>
          </div>
        )}
      </div>
    </article>
  )
}
