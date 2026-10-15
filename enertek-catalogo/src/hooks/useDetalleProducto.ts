import { useCallback } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'

/**
 * Detalle de producto guardado en la URL (?p=ID), en cualquier ruta que renderice el catálogo.
 * El botón atrás lo cierra de forma natural; si se entró directo con ?p=, al cerrar solo se quita `p`.
 */
export function useDetalleProducto() {
  const location = useLocation()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const id = params.get('p')

  const abrir = useCallback(
    (idProducto: string) => {
      const nuevo = new URLSearchParams(params)
      nuevo.set('p', idProducto)
      setParams(nuevo, { state: { detalle: true } })
    },
    [params, setParams],
  )

  const cerrar = useCallback(() => {
    if (location.state?.detalle) navigate(-1)
    else
      setParams(
        (actual) => {
          const nuevo = new URLSearchParams(actual)
          nuevo.delete('p')
          return nuevo
        },
        { replace: true },
      )
  }, [location.state, navigate, setParams])

  return { id, abrir, cerrar }
}
