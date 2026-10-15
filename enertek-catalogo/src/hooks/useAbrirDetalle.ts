import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'

/** Abre el detalle de un producto en el catálogo (/catalogo?p=ID) desde otra página. */
export function useAbrirDetalle() {
  const navigate = useNavigate()
  return useCallback(
    (id: string) => navigate(`/catalogo?p=${encodeURIComponent(id)}`, { state: { detalle: true } }),
    [navigate],
  )
}
