export const WHATSAPP_NUMERO = '503XXXXXXXX' // placeholder hasta tener el número de ventas
export const SITIO_URL = 'https://enertekcatalogo.web.app'

// Contacto: vacío = pendiente. Solo se muestra lo que tenga un valor real.
export const HORARIO = ''
export const UBICACION = ''

/** El número de WhatsApp es real cuando ya no tiene las X del placeholder. */
export const WHATSAPP_REAL = !/x/i.test(WHATSAPP_NUMERO)
