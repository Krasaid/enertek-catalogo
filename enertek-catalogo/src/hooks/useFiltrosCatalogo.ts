import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { FILTROS_VACIOS, escribirFiltros, hayFiltros, leerFiltros, type Filtros } from '../catalogo/filtros'

/**
 * Filtros del catálogo guardados en la URL.
 * Los filtros se escriben con push (el botón atrás deshace el último);
 * la búsqueda se escribe con replace para no llenar el historial.
 */
export function useFiltrosCatalogo() {
  const [params, setParams] = useSearchParams()
  const filtros = useMemo(() => leerFiltros(params), [params])

  const cambiar = useCallback(
    (cambio: Partial<Filtros>, replace: boolean) => {
      setParams((actual) => escribirFiltros(actual, { ...leerFiltros(actual), ...cambio }), { replace })
    },
    [setParams],
  )

  const setCategorias = useCallback(
    (categorias: string[]) => {
      cambiar({ categorias }, false)
    },
    [cambiar],
  )
  const setMarcas = useCallback((marcas: string[]) => cambiar({ marcas }, false), [cambiar])
  const setConectores = useCallback((conectores: string[]) => cambiar({ conectores }, false), [cambiar])
  const setQ = useCallback((q: string) => cambiar({ q }, true), [cambiar])
  const setOrden = useCallback((orden: Filtros['orden']) => cambiar({ orden }, false), [cambiar])
  const limpiar = useCallback(() => cambiar(FILTROS_VACIOS, false), [cambiar])

  return { filtros, activos: hayFiltros(filtros), setCategorias, setMarcas, setConectores, setQ, setOrden, limpiar, cambiar }
}
