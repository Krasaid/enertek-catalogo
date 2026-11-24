import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useCatalogo } from '../catalogo/CatalogoContext'
import { categoriaPorNombre, imagenesDe } from '../catalogo/derivados'
import { ProductCard } from '../components/ProductCard'
import { Badge } from '../components/Badge'
import { useCotizacion } from '../cotizacion/CotizacionContext'
import { urlWhatsApp } from '../cotizacion/mensaje'

function actualizarMetadatos(nombre?: string, marca?: string, descripcion?: string, encontrado = true) {
  const titulo = !encontrado
    ? 'Producto no encontrado · Enertek'
    : nombre ? `${nombre} · Enertek` : 'Producto · Enertek'
  const resumen = nombre
    ? (descripcion || `${nombre}${marca ? ` de ${marca}` : ''}. Consulta este producto en Enertek.`)
    : 'Consulta los productos de Enertek.'
  const url = `${window.location.origin}${window.location.pathname}`
  const fijar = (selector: string, contenido: string) => {
    document.querySelector(selector)?.setAttribute('content', contenido)
  }

  document.title = titulo
  fijar('meta[name="description"]', resumen)
  fijar('meta[name="robots"]', encontrado ? 'index, follow' : 'noindex, follow')
  fijar('meta[property="og:title"]', titulo)
  fijar('meta[property="og:description"]', resumen)
  fijar('meta[property="og:url"]', url)
  fijar('meta[name="twitter:title"]', titulo)
  fijar('meta[name="twitter:description"]', resumen)
  document.querySelector('link[rel="canonical"]')?.setAttribute('href', url)
}

export function ProductoPage() {
  const { id } = useParams()
  const { productos, estado } = useCatalogo()
  const { agregar, cambiarCantidad, cantidadDe } = useCotizacion()
  const [indice, setIndice] = useState(0)
  const [cantidad, setCantidad] = useState(1)
  const [aviso, setAviso] = useState('')
  const p = productos.find((item) => item.id === id)
  const imagenes = p ? imagenesDe(p) : []
  const relacionados = p ? productos.filter((item) => item.id !== p.id && item.categoria === p.categoria).slice(0, 4) : []

  useEffect(() => {
    actualizarMetadatos(p?.nombre, p?.marca, p?.descripcion, Boolean(p))
  }, [p])
  useEffect(() => {
    if (!aviso) return
    const timer = window.setTimeout(() => setAviso(''), 3000)
    return () => window.clearTimeout(timer)
  }, [aviso])

  if (estado === 'cargando') return <div className="catalogo__vacio" aria-busy="true">Cargando producto…</div>
  if (!p) return <div className="catalogo__vacio"><h1>Producto no encontrado</h1><p>Este producto no está en el catálogo.</p><Link className="btn btn--primario" to="/catalogo">Ver catálogo</Link></div>

  const categoria = categoriaPorNombre(p.categoria)
  const actual = imagenes[Math.min(indice, imagenes.length - 1)]
  const consultar = urlWhatsApp(`Hola, quiero información sobre ${p.nombre} (Cód. ${p.id})`)
  const compartir = async () => {
    const url = window.location.href
    try {
      if (navigator.share) await navigator.share({ title: p.nombre, url })
      else { await navigator.clipboard.writeText(url); setAviso('Enlace copiado') }
    } catch { /* Compartir puede cancelarse. */ }
  }

  return (
    <div className="producto-pagina">
      <nav className="migas" aria-label="Ruta de navegación"><Link to="/">Inicio</Link><span>/</span>
        {categoria ? <Link to={`/catalogo?categoria=${categoria.slug}`}>{categoria.nombre}</Link> : <span>{p.categoria}</span>}
        <span>/</span><span aria-current="page">{p.nombre}</span></nav>
      <div className="producto-ficha">
        <div className="producto-ficha__galeria">
          <div className="producto-ficha__foto">
            {actual ? <img src={actual} alt={`${p.nombre}, imagen ${indice + 1}`} width={800} height={800} /> : <span className="tarjeta__vacio">{p.marca || p.categoria}</span>}
            {p.destacado && <Badge>Destacado</Badge>}
          </div>
          {imagenes.length > 1 && <>
            <div className="producto-ficha__miniaturas">{imagenes.map((src, i) => <button key={`${src}-${i}`} type="button" className={i === indice ? 'producto-ficha__mini producto-ficha__mini--activa' : 'producto-ficha__mini'} aria-label={`Ver imagen ${i + 1} de ${imagenes.length}`} aria-pressed={i === indice} onClick={() => setIndice(i)}><img src={src} alt="" width={64} height={64} /></button>)}</div>
            <div className="producto-ficha__indicadores" role="group" aria-label="Imágenes del producto">
              <button type="button" aria-label="Imagen anterior" onClick={() => setIndice((indice + imagenes.length - 1) % imagenes.length)}>‹</button>
              <span className="producto-ficha__puntos">{imagenes.map((_, i) => <button key={i} type="button" className={i === indice ? 'producto-ficha__punto producto-ficha__punto--activo' : 'producto-ficha__punto'} aria-label={`Ver imagen ${i + 1} de ${imagenes.length}`} aria-current={i === indice ? 'true' : undefined} onClick={() => setIndice(i)} />)}</span>
              <button type="button" aria-label="Imagen siguiente" onClick={() => setIndice((indice + 1) % imagenes.length)}>›</button>
            </div>
          </>}
        </div>
        <div className="producto-ficha__datos">
          <p className="tarjeta__sec">{[p.marca, `Cód. ${p.id}`].filter(Boolean).join(' · ')}</p>
          <h1>{p.nombre}</h1>
          <div className="producto-ficha__chips">{p.conectores.map((c) => <span className="tarjeta__chip" key={c}>{c}</span>)}{p.compatibilidad.map((c) => <span className="tarjeta__chip" key={c}>{c}</span>)}</div>
          {p.descripcion && <p className="producto-ficha__descripcion">{p.descripcion}</p>}
          {p.disponibilidad === 'agotado' && <p className="producto-ficha__estado">Agotado</p>}
          {p.disponibilidad === 'pocas_unidades' && <p className="producto-ficha__estado">Pocas unidades</p>}
          <div className="producto-ficha__acciones">
            <div className="stepper" role="group" aria-label={`Cantidad de ${p.nombre}`}><button type="button" aria-label="Reducir cantidad" onClick={() => setCantidad(Math.max(1, cantidad - 1))}>−</button><output>{cantidad}</output><button type="button" aria-label="Aumentar cantidad" onClick={() => setCantidad(Math.min(99, cantidad + 1))}>+</button></div>
            <button type="button" className="btn btn--primario" onClick={() => agregar(p, cantidad)}>Agregar a cotización</button>
          </div>
          <a className="btn btn--secundario" href={consultar} target="_blank" rel="noopener noreferrer">Preguntar por este producto</a>
          <button type="button" className="btn btn--discreto" onClick={compartir}>Compartir</button>
          {aviso && <p className="toast-compartir" role="status" aria-live="polite">{aviso}</p>}
          <h2 className="seccion__titulo">Especificaciones</h2>
          <dl className="producto-ficha__especificaciones">
            {p.marca && <div><dt>Marca</dt><dd>{p.marca}</dd></div>}
            <div><dt>Código</dt><dd>{p.id}</dd></div>
            {p.categoria && <div><dt>Categoría</dt><dd>{p.categoria}</dd></div>}
            {p.conectores.length > 0 && <div><dt>Conector</dt><dd>{p.conectores.join(', ')}</dd></div>}
            {p.compatibilidad.length > 0 && <div><dt>Compatibilidad</dt><dd>{p.compatibilidad.join(', ')}</dd></div>}
          </dl>
        </div>
      </div>
      {relacionados.length > 0 && <section className="producto-relacionados"><h2 className="seccion__titulo">También te puede servir</h2><div className="grilla">{relacionados.map((item) => <ProductCard key={item.id} producto={item} cantidad={cantidadDe(item.id)} onAgregar={agregar} onCambiar={cambiarCantidad} />)}</div></section>}
      <div className="producto-barra"><span>Cant. {cantidad}</span><button type="button" className="btn btn--primario" onClick={() => agregar(p, cantidad)}>Agregar a cotización</button></div>
    </div>
  )
}
