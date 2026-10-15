import { useMemo } from 'react'
import { useCatalogo } from '../catalogo/CatalogoContext'
import { imagenesDe } from '../catalogo/derivados'
import { useDetalleProducto } from '../hooks/useDetalleProducto'
import { desplazarA } from '../lib/scroll'

const MAX_FOTOS = 3

/** Portada compacta: texto a la izquierda y fotos de productos reales a la derecha (sin duplicar ni rellenar). */
export function Portada() {
  const { productos } = useCatalogo()
  const detalle = useDetalleProducto()

  // Productos con foto; los destacados primero. Cada producto aparece una sola vez.
  const fotos = useMemo(() => {
    const conFoto = productos.filter((p) => imagenesDe(p).length > 0)
    const ordenados = [...conFoto.filter((p) => p.destacado), ...conFoto.filter((p) => !p.destacado)]
    return ordenados.slice(0, MAX_FOTOS).map((p) => ({ id: p.id, nombre: p.nombre, src: imagenesDe(p)[0] }))
  }, [productos])

  return (
    <section className="portada" aria-labelledby="titulo-portada">
      <div className="portada__texto">
        <h1 id="titulo-portada" className="portada__titulo">Accesorios y soluciones para tu día a día.</h1>
        <p className="portada__descripcion">Explora nuestros productos, arma tu lista y cotiza por WhatsApp.</p>
        <div className="portada__acciones">
          <button type="button" className="btn btn--primario" onClick={() => desplazarA('catalogo')}>
            Explorar productos
          </button>
          <button type="button" className="btn btn--discreto" onClick={() => desplazarA('como-cotizar')}>
            Cómo cotizar
          </button>
        </div>
      </div>

      {fotos.length > 0 && (
        <ul className={`portada__fotos portada__fotos--${fotos.length}`}>
          {fotos.map((f, i) => (
            <li key={f.id}>
              <button
                type="button"
                className="portada__foto"
                onClick={() => detalle.abrir(f.id)}
                aria-label={`Ver detalle de ${f.nombre}`}
              >
                <img
                  src={f.src}
                  alt=""
                  width={320}
                  height={320}
                  loading={i === 0 ? 'eager' : 'lazy'}
                  fetchPriority={i === 0 ? 'high' : 'auto'}
                  decoding="async"
                />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
