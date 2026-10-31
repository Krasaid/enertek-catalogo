const PASOS = [
  { titulo: 'Agrega productos', detalle: 'Elige lo que necesitas del catálogo.' },
  { titulo: 'Ajusta cantidades', detalle: 'Revisa tu lista antes de enviarla.' },
  { titulo: 'Envía por WhatsApp', detalle: 'Recibe atención para tu cotización.' },
]

export function ComoCotizar() {
  return (
    <section id="como-cotizar" className="pasos" aria-labelledby="titulo-pasos">
      <h2 id="titulo-pasos" className="pasos__titulo">Cómo cotizar</h2>
      <ol className="pasos__lista">
        {PASOS.map((p) => <li key={p.titulo}><span><strong>{p.titulo}</strong><small>{p.detalle}</small></span></li>)}
      </ol>
    </section>
  )
}
