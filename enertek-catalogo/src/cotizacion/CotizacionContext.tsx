import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useCatalogo, type Producto } from '../catalogo/CatalogoContext'
import { marcaVerificada } from '../catalogo/derivados'

export interface ItemCotizacion {
  id: string
  cantidad: number
  nombre: string
  marca: string
}

interface Datos {
  items: ItemCotizacion[]
  nombreCliente: string
  notas: string
}

interface Valor extends Datos {
  agregar: (p: Pick<Producto, 'id' | 'nombre' | 'marca'>, cantidad?: number) => void
  cambiarCantidad: (id: string, n: number) => void
  quitar: (id: string) => void
  vaciar: () => void
  setNombreCliente: (v: string) => void
  setNotas: (v: string) => void
  totalItems: number
  cantidadDe: (id: string) => number
  drawerAbierto: boolean
  abrirDrawer: () => void
  cerrarDrawer: () => void
  aviso: { id: number; nombre: string; productoId: string; cantidadAnterior: number } | null
  cerrarAviso: () => void
  deshacerAgregado: () => void
}

const CLAVE = 'enertek_cotizacion_v1'
const MAX = 99
const VACIO: Datos = { items: [], nombreCliente: '', notas: '' }

const limitar = (n: number) => Math.min(MAX, Math.max(1, Math.round(n)))

/** Valida un ítem leído de localStorage; null si no tiene la forma esperada. */
function itemValido(x: unknown): ItemCotizacion | null {
  if (!x || typeof x !== 'object') return null
  const o = x as Record<string, unknown>
  if (typeof o.id !== 'string' || o.id === '') return null
  if (typeof o.cantidad !== 'number' || !Number.isFinite(o.cantidad) || o.cantidad < 1) return null
  if (typeof o.nombre !== 'string' || typeof o.marca !== 'string') return null
  // Las listas guardadas antes pueden traer una familia de dispositivos (p. ej. "iPhone") como marca
  return { id: o.id, cantidad: limitar(o.cantidad), nombre: o.nombre, marca: marcaVerificada(o.marca) }
}

function parsear(raw: string | null): Datos {
  if (!raw) return VACIO
  try {
    const d = JSON.parse(raw)
    if (!d || typeof d !== 'object' || d.v !== 1) return VACIO
    const vistos = new Set<string>()
    const items: ItemCotizacion[] = []
    if (Array.isArray(d.items)) {
      for (const x of d.items) {
        const it = itemValido(x)
        if (it && !vistos.has(it.id)) {
          vistos.add(it.id)
          items.push(it)
        }
      }
    }
    return {
      items,
      nombreCliente: typeof d.nombreCliente === 'string' ? d.nombreCliente : '',
      notas: typeof d.notas === 'string' ? d.notas : '',
    }
  } catch {
    return VACIO
  }
}

function leer(): Datos {
  try {
    return parsear(localStorage.getItem(CLAVE))
  } catch {
    return VACIO
  }
}

const Contexto = createContext<Valor | null>(null)

export function CotizacionProvider({ children }: { children: ReactNode }) {
  const { productos, estado } = useCatalogo()
  const [datos, setDatos] = useState<Datos>(leer)
  const [drawerAbierto, setDrawerAbierto] = useState(false)
  const [aviso, setAviso] = useState<Valor['aviso']>(null)

  // Con el catálogo listo, nombre y marca se toman de los datos actuales.
  // Un ítem que ya no esté en el catálogo se conserva tal cual.
  const items = useMemo(() => {
    if (estado !== 'listo') return datos.items
    const porId = new Map(productos.map((p) => [p.id, p]))
    return datos.items.map((it) => {
      const p = porId.get(it.id)
      return p ? { ...it, nombre: p.nombre, marca: p.marca } : it
    })
  }, [datos.items, productos, estado])

  const { nombreCliente, notas } = datos

  useEffect(() => {
    try {
      const json = JSON.stringify({ v: 1, items, nombreCliente, notas })
      if (localStorage.getItem(CLAVE) !== json) localStorage.setItem(CLAVE, json)
    } catch {
      /* sin persistencia si el navegador lo bloquea */
    }
  }, [items, nombreCliente, notas])

  useEffect(() => {
    const alCambiar = (e: StorageEvent) => {
      if (e.key === CLAVE || e.key === null) setDatos(leer())
    }
    window.addEventListener('storage', alCambiar)
    return () => window.removeEventListener('storage', alCambiar)
  }, [])

  const abrirDrawer = useCallback(() => setDrawerAbierto(true), [])
  const cerrarDrawer = useCallback(() => setDrawerAbierto(false), [])

  const agregar = useCallback((p: Pick<Producto, 'id' | 'nombre' | 'marca'>, cantidad = 1) => {
    const cantidadAnterior = datos.items.find((it) => it.id === p.id)?.cantidad ?? 0
    setAviso({ id: Date.now(), nombre: p.nombre, productoId: p.id, cantidadAnterior })
    setDatos((d) => {
      const existe = d.items.some((it) => it.id === p.id)
      return {
        ...d,
        items: existe
          ? d.items.map((it) => (it.id === p.id ? { ...it, cantidad: limitar(it.cantidad + cantidad) } : it))
          : [...d.items, { id: p.id, cantidad: limitar(cantidad), nombre: p.nombre, marca: p.marca }],
      }
    })
  }, [datos.items])

  const cerrarAviso = useCallback(() => setAviso(null), [])
  const deshacerAgregado = useCallback(() => {
    if (!aviso) return
    setDatos((d) => ({
      ...d,
      items: aviso.cantidadAnterior === 0
        ? d.items.filter((it) => it.id !== aviso.productoId)
        : d.items.map((it) => it.id === aviso.productoId ? { ...it, cantidad: aviso.cantidadAnterior } : it),
    }))
    setAviso(null)
  }, [aviso])

  const cambiarCantidad = useCallback((id: string, n: number) => {
    if (Number.isNaN(n)) return
    setDatos((d) => ({
      ...d,
      items:
        n <= 0
          ? d.items.filter((it) => it.id !== id)
          : d.items.map((it) => (it.id === id ? { ...it, cantidad: limitar(n) } : it)),
    }))
  }, [])

  const quitar = useCallback((id: string) => {
    setDatos((d) => ({ ...d, items: d.items.filter((it) => it.id !== id) }))
  }, [])

  const vaciar = useCallback(() => setDatos((d) => ({ ...d, items: [] })), [])
  const setNombreCliente = useCallback((v: string) => setDatos((d) => ({ ...d, nombreCliente: v })), [])
  const setNotas = useCallback((v: string) => setDatos((d) => ({ ...d, notas: v })), [])

  const valor = useMemo<Valor>(() => {
    const totalItems = items.reduce((s, it) => s + it.cantidad, 0)
    return {
      items,
      nombreCliente,
      notas,
      agregar,
      cambiarCantidad,
      quitar,
      vaciar,
      setNombreCliente,
      setNotas,
      totalItems,
      cantidadDe: (id) => items.find((it) => it.id === id)?.cantidad ?? 0,
      drawerAbierto,
      abrirDrawer,
      cerrarDrawer,
      aviso,
      cerrarAviso,
      deshacerAgregado,
    }
  }, [
    items, nombreCliente, notas, agregar, cambiarCantidad, quitar, vaciar,
    setNombreCliente, setNotas, drawerAbierto, abrirDrawer, cerrarDrawer, aviso, cerrarAviso, deshacerAgregado,
  ])

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCotizacion(): Valor {
  const v = useContext(Contexto)
  if (!v) throw new Error('useCotizacion debe usarse dentro de CotizacionProvider')
  return v
}
