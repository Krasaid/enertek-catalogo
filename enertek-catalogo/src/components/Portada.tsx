import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useCatalogo } from '../catalogo/CatalogoContext'
import { imagenesDe } from '../catalogo/derivados'
import { HERO_IMAGEN, LEMA } from '../config'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { desplazarA } from '../lib/scroll'

const MAX_FOTOS = 3

/** Portada compacta: texto a la izquierda y, en pantallas anchas, fotos de productos reales a la derecha. */
export function Portada() {
  const { productos } = useCatalogo()
  // En móvil no se renderizan (ni se descargan): categorías y productos deben verse primero
  const conFotos = useMediaQuery('(min-width: 640px)')

  // Productos con foto; los destacados primero. Cada producto aparece una sola vez.
  const fotos = useMemo(() => {
    const conFoto = productos.filter((p) => imagenesDe(p).length > 0)
    const ordenados = [...conFoto.filter((p) => p.destacado), ...conFoto.filter((p) => !p.destacado)]
    const elegidos = ordenados.slice(0, HERO_IMAGEN ? MAX_FOTOS - 1 : MAX_FOTOS)
      .map((p) => ({ id: p.id, nombre: p.nombre, src: imagenesDe(p)[0] }))
    return HERO_IMAGEN ? [{ id: '', nombre: 'Enertek', src: HERO_IMAGEN }, ...elegidos] : elegidos
  }, [productos])

  return (
    <section className="portada" aria-labelledby="titulo-portada">
      <div className="portada__texto">
        <p className="portada__lema">{LEMA}</p>
        <h1 id="titulo-portada" className="portada__titulo">Accesorios y soluciones para tu día a día.</h1>
        <p className="portada__descripcion">Explora nuestros productos, arma tu lista y cotiza por WhatsApp.</p>
        <div className="portada__acciones">
          <Link to="/catalogo" className="btn btn--primario">Explorar productos</Link>
          <button type="button" className="btn btn--discreto" onClick={() => desplazarA('como-cotizar')}>
            Cómo cotizar
          </button>
        </div>
      </div>

      {conFotos && fotos.length > 0 && (
        <ul className={`portada__fotos portada__fotos--${fotos.length}`}>
          {fotos.map((f, i) => (
            <li key={f.id}>
              {f.id ? <Link className="portada__foto" to={`/producto/${encodeURIComponent(f.id)}`} aria-label={`Ver detalle de ${f.nombre}`}>
                <img
                  src={f.src}
                  alt=""
                  width={320}
                  height={320}
                  loading={i === 0 ? 'eager' : 'lazy'}
                  fetchPriority={i === 0 ? 'high' : 'auto'}
                  decoding="async"
                />
              </Link> : <div className="portada__foto"><img src={f.src} alt="Enertek" width={320} height={320} /></div>}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
