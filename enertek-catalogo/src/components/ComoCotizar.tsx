const PASOS = ['Elige tus productos.', 'Revisa las cantidades.', 'Envía tu lista por WhatsApp.']

/** Franja de tres pasos que explica el proceso de cotización. */
export function ComoCotizar() {
  return (
    <section id="como-cotizar" className="pasos" aria-labelledby="titulo-pasos">
      <h2 id="titulo-pasos" className="pasos__titulo">Cómo cotizar</h2>
      <ol className="pasos__lista">
        {PASOS.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ol>
    </section>
  )
}
