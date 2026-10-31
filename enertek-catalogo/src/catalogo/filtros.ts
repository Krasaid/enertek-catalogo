import type { Producto } from './CatalogoContext'
import { categoriaPorNombre, normalizar } from './derivados'
import { coincideBusqueda } from './busqueda'

export interface Filtros {
  categorias: string[]
  marcas: string[]
  conectores: string[]
  q: string
  orden: 'destacados' | 'nombre'
}

export const FILTROS_VACIOS: Filtros = { categorias: [], marcas: [], conectores: [], q: '', orden: 'destacados' }
const lista = (valor: string | null): string[] => valor ? valor.split(',').map((v) => v.trim()).filter(Boolean) : []

export function leerFiltros(params: URLSearchParams): Filtros {
  return {
    categorias: lista(params.get('categoria')),
    marcas: lista(params.get('marca')),
    conectores: lista(params.get('conector')),
    q: params.get('q') ?? '',
    orden: params.get('orden') === 'nombre' ? 'nombre' : 'destacados',
  }
}

export function escribirFiltros(params: URLSearchParams, f: Filtros): URLSearchParams {
  const nuevo = new URLSearchParams(params)
  const poner = (clave: string, valor: string) => valor ? nuevo.set(clave, valor) : nuevo.delete(clave)
  poner('categoria', f.categorias.join(','))
  poner('marca', f.marcas.join(','))
  poner('conector', f.conectores.join(','))
  poner('q', f.q.trim() ? f.q : '')
  poner('orden', f.orden === 'destacados' ? '' : f.orden)
  return nuevo
}

export const hayFiltros = (f: Filtros) => f.categorias.length + f.marcas.length + f.conectores.length > 0 || f.q.trim() !== '' || f.orden !== 'destacados'

export function filtrarProductos(productos: Producto[], f: Filtros): Producto[] {
  const categorias = new Set(f.categorias)
  const marcas = new Set(f.marcas.map(normalizar))
  const conectores = new Set(f.conectores.map(normalizar))
  const resultado = productos.filter((p) => {
    if (categorias.size && !categorias.has(categoriaPorNombre(p.categoria)?.slug ?? '')) return false
    if (marcas.size && !marcas.has(normalizar(p.marca))) return false
    if (conectores.size && !p.conectores.some((c) => conectores.has(normalizar(c)))) return false
    return coincideBusqueda(p, f.q)
  })
  return f.orden === 'nombre' ? resultado.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')) : resultado
}
