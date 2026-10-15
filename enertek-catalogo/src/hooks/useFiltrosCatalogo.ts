import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { FILTROS_VACIOS, conectorVisible, escribirFiltros, hayFiltros, leerFiltros, type Filtros } from '../catalogo/filtros'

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

  // Si las categorías elegidas dejan de admitir conector, el filtro de conector se limpia
  const setCategorias = useCallback(
    (categorias: string[]) => {
      setParams((actual) => {
        const f = leerFiltros(actual)
        return escribirFiltros(actual, {
          ...f,
          categorias,
          conectores: conectorVisible(categorias) ? f.conectores : [],
        })
      })
    },
    [setParams],
  )
  const setMarcas = useCallback((marcas: string[]) => cambiar({ marcas }, false), [cambiar])
  const setConectores = useCallback((conectores: string[]) => cambiar({ conectores }, false), [cambiar])
  const setQ = useCallback((q: string) => cambiar({ q }, true), [cambiar])
  const limpiar = useCallback(() => cambiar(FILTROS_VACIOS, false), [cambiar])

  return { filtros, activos: hayFiltros(filtros), setCategorias, setMarcas, setConectores, setQ, limpiar, cambiar }
}
