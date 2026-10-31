import type { Producto } from './CatalogoContext'

export interface Categoria {
  slug: string
  nombre: string
}

export const CATEGORIAS: readonly Categoria[] = [
  { slug: 'cargadores', nombre: 'Cargadores' },
  { slug: 'cables', nombre: 'Cables' },
  { slug: 'audio', nombre: 'Audio' },
  { slug: 'iluminacion', nombre: 'Iluminación' },
  { slug: 'baterias', nombre: 'Baterías' },
  { slug: 'hogar-y-varios', nombre: 'Hogar y varios' },
]

/** Mínimo de marcas para mostrar el bloque (y el enlace) de Marcas en la landing. */
export const MIN_MARCAS = 3

export interface ConConteo {
  nombre: string
  conteo: number
}

/** Minúsculas y sin tildes, igual que el campo `busqueda`. */
export function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()
}

/** Familias o tipos de dispositivo: nombran para qué equipo es un accesorio, no quién lo fabricó. */
const FAMILIAS_DISPOSITIVO = [
  'iphone', 'ipad', 'ipod', 'macbook', 'airpods', 'apple watch',
  'android', 'celular', 'smartphone', 'tablet', 'laptop',
]

/** "iPhone" o "iPhone 14 Pro" son una familia de dispositivos; "Apple" o "Tike" no. */
export function esFamiliaDispositivo(valor: string): boolean {
  const n = normalizar(valor)
  return FAMILIAS_DISPOSITIVO.some((f) => n === f || n.startsWith(`${f} `))
}

/**
 * Marca solo cuando identifica al fabricante. Si el dato trae una familia de dispositivos o está vacío
 * devuelve '' (sin marca): no se reemplaza por otra ni se supone que el accesorio sea original.
 */
export function marcaVerificada(valor: unknown): string {
  if (typeof valor !== 'string') return ''
  const limpia = valor.trim()
  return limpia && !esFamiliaDispositivo(limpia) ? limpia : ''
}

/** Cuenta valores agrupando sin importar mayúsculas ni tildes; muestra la primera grafía vista. */
function contar(valores: string[]): ConConteo[] {
  const grupos = new Map<string, ConConteo>()
  for (const v of valores) {
    const limpio = v.trim()
    if (!limpio) continue
    const clave = normalizar(limpio)
    const g = grupos.get(clave)
    if (g) g.conteo += 1
    else grupos.set(clave, { nombre: limpio, conteo: 1 })
  }
  return [...grupos.values()].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
}

export function marcasDe(productos: Producto[]): ConConteo[] {
  return contar(productos.map((p) => p.marca))
}

export function conectoresDe(productos: Producto[]): ConConteo[] {
  return contar(productos.flatMap((p) => p.conectores))
}

/** Conteo por slug de categoría; los productos con categoría desconocida no se cuentan. */
export function conteoPorCategoria(productos: Producto[]): Record<string, number> {
  const conteo: Record<string, number> = {}
  for (const p of productos) {
    const c = categoriaPorNombre(p.categoria)
    if (c) conteo[c.slug] = (conteo[c.slug] ?? 0) + 1
  }
  return conteo
}

/** Imágenes del producto: `imagenes`, si no `[imagen]`, si no lista vacía. */
export function imagenesDe(p: Pick<Producto, 'imagen' | 'imagenes'>): string[] {
  if (p.imagenes?.length) return p.imagenes
  return p.imagen ? [p.imagen] : []
}

/** Primer producto destacado y disponible, o null. */
export function destacadoPrincipal(productos: Producto[]): Producto | null {
  return productos.find((p) => p.destacado && p.disponibilidad !== 'agotado') ?? null
}

/** Productos que muestra la landing. */
export const MAX_PREVIA = 8

/**
 * Vista previa de la landing: solo productos disponibles, los destacados primero y el resto después,
 * sin repetir ninguno y sin rellenar si hay menos de `max`.
 */
export function productosParaPrevia(productos: Producto[], max: number = MAX_PREVIA): Producto[] {
  const disponibles = productos.filter((p) => p.disponibilidad !== 'agotado')
  const orden = [...disponibles.filter((p) => p.destacado), ...disponibles.filter((p) => !p.destacado)]
  const vistos = new Set<string>()
  const previa: Producto[] = []
  for (const p of orden) {
    if (vistos.has(p.id)) continue
    vistos.add(p.id)
    previa.push(p)
    if (previa.length === max) break
  }
  return previa
}

/** Categoría por slug (para la URL), o undefined. */
export function categoriaPorSlug(slug: string): Categoria | undefined {
  return CATEGORIAS.find((c) => c.slug === slug)
}

/** Categoría por nombre del producto, ignorando mayúsculas y tildes. */
export function categoriaPorNombre(nombre: string): Categoria | undefined {
  const n = normalizar(nombre)
  return CATEGORIAS.find((c) => normalizar(c.nombre) === n)
}
