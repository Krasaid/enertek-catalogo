/** Misma forma que ProductCard, para que no haya saltos al cargar. */
export function TarjetaEsqueleto() {
  return (
    <div className="tarjeta tarjeta--esqueleto" aria-hidden="true">
      <div className="tarjeta__media" />
      <div className="tarjeta__cuerpo">
        <span className="esqueleto esqueleto--linea esqueleto--corta" />
        <span className="esqueleto esqueleto--linea" />
        <span className="esqueleto esqueleto--linea esqueleto--corta" />
      </div>
      <div className="tarjeta__accion">
        <span className="esqueleto esqueleto--boton" />
      </div>
    </div>
  )
}
