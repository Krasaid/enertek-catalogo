import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { collection, getDocs, query, where } from 'firebase/firestore/lite'
import { db } from '../firebase'

export interface Producto {
  id: string
  nombre: string
  busqueda: string
  categoria: string
  marca: string
  conectores: string[]
  imagen: string
  imagenes: string[]
  disponibilidad: 'disponible' | 'agotado'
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

const CLAVE_CACHE = 'enertek_catalogo_v1'
const TTL_MS = 10 * 60 * 1000

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normalizar(id: string, d: Record<string, any>): Producto {
  const imagenes: string[] =
    Array.isArray(d.imagenes) && d.imagenes.length ? d.imagenes : d.imagen ? [d.imagen] : []
  return {
    id,
    nombre: d.nombre ?? '',
    busqueda: d.busqueda ?? '',
    categoria: d.categoria ?? '',
    marca: d.marca ?? '',
    conectores: Array.isArray(d.conectores) ? d.conectores : [],
    imagen: imagenes[0] ?? '',
    imagenes,
    disponibilidad: d.disponibilidad === 'disponible' ? 'disponible' : 'agotado',
    destacado: d.destacado === true,
    orden: typeof d.orden === 'number' ? d.orden : 0,
    actualizado: d.actualizado?.toMillis?.() ?? 0,
  }
}

function ordenar(lista: Producto[]): Producto[] {
  return [...lista].sort((a, b) => {
    if (a.disponibilidad !== b.disponibilidad) return a.disponibilidad === 'disponible' ? -1 : 1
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
