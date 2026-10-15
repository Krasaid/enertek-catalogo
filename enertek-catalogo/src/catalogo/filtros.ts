import type { Producto } from './CatalogoContext'
import { categoriaPorNombre, normalizar } from './derivados'

export interface Filtros {
  categorias: string[] // slugs
  marcas: string[]
  conectores: string[]
  q: string
}

export const FILTROS_VACIOS: Filtros = { categorias: [], marcas: [], conectores: [], q: '' }

const lista = (valor: string | null): string[] =>
  valor ? valor.split(',').map((v) => v.trim()).filter(Boolean) : []

/** Lee ?categoria=&marca=&conector=&q= (varios valores separados por comas). */
export function leerFiltros(params: URLSearchParams): Filtros {
  return {
    categorias: lista(params.get('categoria')),
    marcas: lista(params.get('marca')),
    conectores: lista(params.get('conector')),
    q: params.get('q') ?? '',
  }
}

/** Escribe los filtros sobre una copia de los parámetros, sin tocar otros (como `p`). */
export function escribirFiltros(params: URLSearchParams, f: Filtros): URLSearchParams {
  const nuevo = new URLSearchParams(params)
  const poner = (clave: string, valor: string) => (valor ? nuevo.set(clave, valor) : nuevo.delete(clave))
  poner('categoria', f.categorias.join(','))
  poner('marca', f.marcas.join(','))
  poner('conector', f.conectores.join(','))
  poner('q', f.q.trim() ? f.q : '')
  return nuevo
}

const CON_CONECTOR = new Set(['cargadores', 'cables'])

/** El filtro de conector solo aplica si todas las categorías elegidas son Cargadores y/o Cables. */
export function conectorVisible(categorias: string[]): boolean {
  return categorias.length > 0 && categorias.every((c) => CON_CONECTOR.has(c))
}

export const hayFiltros = (f: Filtros) =>
  f.categorias.length + f.marcas.length + f.conectores.length > 0 || f.q.trim() !== ''

/** Combina categoría, marca, conector y búsqueda (todas las palabras deben aparecer). */
export function filtrarProductos(productos: Producto[], f: Filtros): Producto[] {
  const categorias = new Set(f.categorias)
  const marcas = new Set(f.marcas.map(normalizar))
  const conectores = new Set(f.conectores.map(normalizar))
  const palabras = normalizar(f.q).split(/\s+/).filter(Boolean)

  return productos.filter((p) => {
    if (categorias.size) {
      const slug = categoriaPorNombre(p.categoria)?.slug
      if (!slug || !categorias.has(slug)) return false
    }
    if (marcas.size && !marcas.has(normalizar(p.marca))) return false
    if (conectores.size && !p.conectores.some((c) => conectores.has(normalizar(c)))) return false
    if (palabras.length) {
      const texto = normalizar(`${p.busqueda} ${p.nombre} ${p.marca} ${p.id}`)
      if (!palabras.every((w) => texto.includes(w))) return false
    }
    return true
  })
}
