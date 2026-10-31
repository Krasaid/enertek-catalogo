import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { collection, getDocs, query, where } from 'firebase/firestore/lite'
import { db } from '../firebase'
import { marcaVerificada } from './derivados'

export interface Producto {
  id: string
  nombre: string
  busqueda: string
  categoria: string
  /** Solo el fabricante verificado; '' si el dato no lo identifica (p. ej. trae "iPhone"). */
  marca: string
  conectores: string[]
  /** Solo lo que declara el dato `compatibilidad`; nunca se deduce de la marca ni del nombre. */
  compatibilidad: string[]
  imagen: string
  imagenes: string[]
  descripcion?: string
  disponibilidad?: 'disponible' | 'agotado' | 'pocas_unidades'
  destacado: boolean
  orden: number
  actualizado: number
}

type Estado = 'cargando' | 'listo' | 'error'

interface Valor {
  productos: Producto[]
  estado: Estado
  /** true si falló la actualización y se muestra la última caché guardada */
  desactualizado: boolean
  reintentar: () => void
}

const CLAVE_CACHE = 'enertek_catalogo_v2'
const TTL_MS = 10 * 60 * 1000

function listaDeTextos(valor: unknown): string[] {
  const lista = Array.isArray(valor) ? valor : typeof valor === 'string' ? [valor] : []
  return lista.filter((x): x is string => typeof x === 'string').map((x) => x.trim()).filter(Boolean)
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normalizar(id: string, d: Record<string, any>): Producto {
  const imagenes: string[] =
    Array.isArray(d.imagenes) && d.imagenes.length ? d.imagenes : d.imagen ? [d.imagen] : []
  return {
    id,
    nombre: d.nombre ?? '',
    busqueda: d.busqueda ?? '',
    categoria: d.categoria ?? '',
    marca: marcaVerificada(d.marca),
    conectores: Array.isArray(d.conectores) ? d.conectores : [],
    compatibilidad: listaDeTextos(d.compatibilidad),
    imagen: imagenes[0] ?? '',
    imagenes,
    descripcion: typeof d.descripcion === 'string' ? d.descripcion.trim() : undefined,
    disponibilidad: ['disponible', 'agotado', 'pocas_unidades'].includes(d.disponibilidad) ? d.disponibilidad : undefined,
    destacado: d.destacado === true,
    orden: typeof d.orden === 'number' ? d.orden : 0,
    actualizado: d.actualizado?.toMillis?.() ?? 0,
  }
}

function ordenar(lista: Producto[]): Producto[] {
  return [...lista].sort((a, b) => {
    const rango = (p: Producto) => p.disponibilidad === 'agotado' ? 2 : p.disponibilidad === 'pocas_unidades' ? 1 : 0
    if (rango(a) !== rango(b)) return rango(a) - rango(b)
    if (a.orden !== b.orden) return a.orden - b.orden
    return a.nombre.localeCompare(b.nombre, 'es')
  })
}

function leerCache(): { productos: Producto[]; guardado: number } | null {
  try {
    const raw = localStorage.getItem(CLAVE_CACHE)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function guardarCache(productos: Producto[]) {
  try {
    localStorage.setItem(CLAVE_CACHE, JSON.stringify({ productos, guardado: Date.now() }))
  } catch {
    /* sin caché si el navegador lo bloquea */
  }
}

/** Descarga el catálogo; null si falla. Guarda la caché. */
async function descargar(): Promise<Producto[] | null> {
  try {
    // La regla exige activo == true: sin este filtro Firestore rechaza la consulta
    const snap = await getDocs(query(collection(db, 'catalogo_publico'), where('activo', '==', true)))
    const lista = ordenar(snap.docs.map((d) => normalizar(d.id, d.data())))
    guardarCache(lista)
    return lista
  } catch {
    return null
  }
}

const Contexto = createContext<Valor | null>(null)

export function CatalogoProvider({ children }: { children: ReactNode }) {
  const [productos, setProductos] = useState<Producto[]>(() => leerCache()?.productos ?? [])
  const [estado, setEstado] = useState<Estado>(() => (leerCache() ? 'listo' : 'cargando'))
  const [desactualizado, setDesactualizado] = useState(false)

  const aplicar = useCallback((lista: Producto[] | null) => {
    if (lista) {
      setProductos(lista)
      setEstado('listo')
      setDesactualizado(false)
    } else {
      const hayCache = leerCache() !== null
      setEstado(hayCache ? 'listo' : 'error') // con caché vieja, mejor mostrarla que fallar
      setDesactualizado(hayCache)
    }
  }, [])

  useEffect(() => {
    const cache = leerCache()
    if (cache && Date.now() - cache.guardado < TTL_MS) return
    descargar().then(aplicar)
  }, [aplicar])

  const reintentar = useCallback(() => {
    if (!leerCache()) setEstado('cargando')
    descargar().then(aplicar)
  }, [aplicar])

  return (
    <Contexto.Provider value={{ productos, estado, desactualizado, reintentar }}>
      {children}
    </Contexto.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCatalogo(): Valor {
  const v = useContext(Contexto)
  if (!v) throw new Error('useCatalogo debe usarse dentro de CatalogoProvider')
  return v
}
