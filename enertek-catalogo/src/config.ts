// Número de WhatsApp de ventas: único destino de contacto y de la cotización (formato wa.me, sin "+")
export const WHATSAPP_NUMERO = '50372252659'
export const WHATSAPP_VISIBLE = '7225-2659'
export const SITIO_URL = 'https://enertekcatalogo.web.app'
export const HERO_IMAGEN = '' // URL configurada del hero; vacío usa productos destacados.
export const BUSQUEDAS_FRECUENTES: string[] = [] // TODO: completar con búsquedas frecuentes reales.

export const LEMA = 'Energía y tecnología con fe'

// Contacto: vacío = pendiente. Solo se muestra lo que tenga un valor real.
export const HORARIO = '8:00 a. m. a 8:00 p. m.'
export const UBICACION = ''

/** El número de WhatsApp es real cuando ya no tiene las X del placeholder. */
export const WHATSAPP_REAL = !/x/i.test(WHATSAPP_NUMERO)
