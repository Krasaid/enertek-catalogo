import { useCatalogo } from '../catalogo/CatalogoContext'
import { useCotizacion } from '../cotizacion/CotizacionContext'
import { useDetalleProducto } from '../hooks/useDetalleProducto'
import { DetalleProducto } from './DetalleProducto'

/** Modal de detalle del producto indicado en ?p=ID; se monta en cualquier vista que muestre productos. */
export function DetalleDesdeUrl() {
  const { productos, estado } = useCatalogo()
  const { agregar, cambiarCantidad, cantidadDe } = useCotizacion()
  const detalle = useDetalleProducto()

  // Sin catálogo cargado no se sabe si el producto existe
  if (detalle.id === null || estado !== 'listo') return null
  const producto = productos.find((p) => p.id === detalle.id) ?? null

  return (
    <DetalleProducto
      producto={producto}
      cantidad={producto ? cantidadDe(producto.id) : 0}
      onAgregar={agregar}
      onCambiar={cambiarCantidad}
      onCerrar={detalle.cerrar}
    />
  )
}
