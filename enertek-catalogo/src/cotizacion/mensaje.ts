import { SITIO_URL, WHATSAPP_NUMERO } from '../config'

export interface ItemMensaje {
  id: string
  cantidad: number
  nombre: string
  marca: string
}

/** Largo máximo de la URL de WhatsApp antes de ofrecer copiar la lista. */
export const MAX_URL = 1800

export function construirMensaje(
  items: ItemMensaje[],
  nombreCliente: string,
  notas: string,
  sitio: string = SITIO_URL,
): string {
  const lineas = ['Hola, quiero cotizar estos productos:']
  items.forEach((it, i) => {
    const marca = it.marca ? ` · ${it.marca}` : ''
    lineas.push(`${i + 1}. ${it.nombre}${marca} · Cód. ${it.id} — Cant. ${it.cantidad}`)
  })
  if (nombreCliente.trim()) lineas.push(`Nombre: ${nombreCliente.trim()}`)
  if (notas.trim()) lineas.push(`Notas: ${notas.trim()}`)
  lineas.push(`Enviado desde ${sitio}`)
  return lineas.join('\n')
}

export function urlWhatsApp(mensaje: string, numero: string = WHATSAPP_NUMERO): string {
  return `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`
}

export function urlChatVacio(numero: string = WHATSAPP_NUMERO): string {
  return `https://wa.me/${numero}`
}

/** Texto para consultar un producto que no aparece en el catálogo. */
export function mensajeBusqueda(q: string): string {
  const texto = q.trim()
  return texto ? `Hola, busco: ${texto}` : 'Hola, quiero consultar por un producto.'
}
