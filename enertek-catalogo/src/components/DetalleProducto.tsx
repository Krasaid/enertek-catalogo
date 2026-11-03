import { useState } from 'react'
import type { Producto } from '../catalogo/CatalogoContext'
import { imagenesDe } from '../catalogo/derivados'
import { Badge } from './Badge'
import { Capa } from './Capa'

interface Props {
  producto: Producto | null
  cantidad: number
  onAgregar: (p: Producto) => void
  onCambiar: (id: string, cantidad: number) => void
  onCerrar: () => void
}

export function DetalleProducto({ producto: p, cantidad, onAgregar, onCambiar, onCerrar }: Props) {
  const [indice, setIndice] = useState(0)
  const [aviso, setAviso] = useState('')

  const compartir = async () => {
    if (!p) return
    const url = `${window.location.origin}/catalogo?p=${encodeURIComponent(p.id)}`
    try {
      if (navigator.share) {
        await navigator.share({ title: p.nombre, url })
        return
      }
      await navigator.clipboard.writeText(url)
      setAviso('Enlace copiado')
    } catch {
      /* el usuario canceló o el navegador no permite copiar */
    }
  }

  if (!p) {
    return (
      <Capa titulo="Producto" variante="modal" sinHistorial onCerrar={onCerrar}>
        <div className="detalle__vacio">
          <p>Este producto ya no está disponible.</p>
          <button type="button" className="btn btn--oscuro" onClick={onCerrar}>Ver catálogo</button>
        </div>
      </Capa>
    )
  }

  const imagenes = imagenesDe(p).slice(0, 3)
  const actual = imagenes[Math.min(indice, imagenes.length - 1)]
  const disponible = p.disponibilidad === 'disponible'

  return (
    <Capa titulo={p.nombre} variante="modal" sinHistorial onCerrar={onCerrar}>
      <div className="detalle">
        <div className="detalle__galeria">
          <div className="detalle__foto">
            {actual ? (
              <img src={actual} alt={p.nombre} width={800} height={800} decoding="async" />
            ) : (
              <span className="tarjeta__vacio">{p.marca || p.categoria}</span>
            )}
            {p.destacado && <Badge>Destacado</Badge>}
          </div>
          {imagenes.length > 1 && (
            <div className="detalle__miniaturas">
              {imagenes.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  className={`detalle__mini${i === indice ? ' detalle__mini--activa' : ''}`}
                  aria-label={`Ver imagen ${i + 1} de ${imagenes.length}`}
                  aria-pressed={i === indice}
                  onClick={() => setIndice(i)}
                >
                  <img src={src} alt="" width={64} height={64} loading="lazy" decoding="async" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="detalle__datos">
          {p.marca && <span className="tarjeta__marca">{p.marca}</span>}
          <dl className="detalle__lista">
            <div><dt className="etiqueta">Categoría</dt><dd>{p.categoria}</dd></div>
            {p.conectores.length > 0 && (
              <div>
                <dt className="etiqueta">{p.conectores.length > 1 ? 'Conectores' : 'Conector'}</dt>
                <dd>{p.conectores.join(', ')}</dd>
              </div>
            )}
            {p.compatibilidad.length > 0 && (
              <div><dt className="etiqueta">Compatibilidad</dt><dd>{p.compatibilidad.join(', ')}</dd></div>
            )}
            <div><dt className="etiqueta">Código</dt><dd>{p.id}</dd></div>
            <div>
              <dt className="etiqueta">Disponibilidad</dt>
              <dd>{disponible ? 'Disponible' : 'Consultar disponibilidad'}</dd>
            </div>
          </dl>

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
          <button type="button" className="btn btn--secundario btn--bloque" onClick={compartir}>
            Compartir
          </button>
          <p className="aviso__estado" role="status">{aviso}</p>
        </div>
      </div>
    </Capa>
  )
}
