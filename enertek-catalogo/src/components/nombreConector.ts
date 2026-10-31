import { normalizar } from '../catalogo/derivados'

export function nombreConector(valor: string): string {
  return ({ 'usb-c': 'USB-C', lightning: 'Lightning (iPhone)', 'micro-usb': 'Micro USB' } as Record<string, string>)[normalizar(valor)] ?? valor
}
