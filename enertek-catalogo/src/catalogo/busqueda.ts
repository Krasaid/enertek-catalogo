import type { Producto } from './CatalogoContext'

// Editar aquí los pares de términos equivalentes.
const PARES = [
  ['bluetooth', 'inalambrico'], ['audifono', 'auricular'], ['cargador', 'adaptador'],
  ['foco', 'bombillo'], ['bateria', 'pila'], ['regleta', 'extension'], ['iphone', 'lightning'],
]

export function normalizarPalabra(valor: string): string {
  const palabra = valor.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  return palabra.length > 4 && palabra.endsWith('es') ? palabra.slice(0, -2)
    : palabra.length > 3 && palabra.endsWith('s') ? palabra.slice(0, -1) : palabra
}

export function palabras(valor: string): string[] {
  return valor.match(/[\p{L}\p{N}]+/gu)?.map(normalizarPalabra).filter(Boolean) ?? []
}

function alternativas(palabra: string): string[] {
  const par = PARES.find((p) => p.includes(palabra))
  return par ? [...par] : [palabra]
}

export function sinonimosDe(q: string): string[] {
  return [...new Set(palabras(q).flatMap((w) => alternativas(w).filter((a) => a !== w)))]
}

export function coincideBusqueda(p: Producto, q: string): boolean {
  const consulta = palabras(q)
  if (consulta.length === 0) return true
  const texto = palabras([p.nombre, p.marca, p.id, p.categoria, ...p.conectores].join(' ')).join(' ')
  return consulta.every((w) => alternativas(w).some((a) => texto.includes(a)))
}
