import { puntos, redes } from '../config/ubicaciones'
import { urlChatVacio } from '../cotizacion/mensaje'

export function DondeEncontrarnos() {
  if (puntos.length === 0) return null
  return (
    <section id="encontrarnos" className="encontrarnos" aria-labelledby="titulo-encontrarnos">
      <h2 id="titulo-encontrarnos" className="seccion__titulo">Dónde encontrarnos</h2>
      <div className="encontrarnos__puntos">
        {puntos.map((p) => <div key={`${p.zona}-${p.detalle}`}><strong>{p.zona}</strong><p>{p.detalle}</p></div>)}
      </div>
      <div className="encontrarnos__acciones">
        <a className="btn btn--primario" href={urlChatVacio()} target="_blank" rel="noopener noreferrer">Escribir por WhatsApp</a>
        {redes.map((r) => <a key={r.url} className="btn btn--secundario" href={r.url} target="_blank" rel="noopener noreferrer">{r.nombre}</a>)}
      </div>
    </section>
  )
}
