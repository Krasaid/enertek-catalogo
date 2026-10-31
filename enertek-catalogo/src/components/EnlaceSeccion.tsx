import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { desplazarA } from '../lib/scroll'

/**
 * Enlace a una sección del inicio (/#id). Si la sección ya está en la página actual se desplaza hasta ella;
 * si no (por ejemplo desde /catalogo), navega al inicio y `Layout` hace el scroll al llegar.
 */
export function EnlaceSeccion({ id, className, children }: { id: string; className?: string; children: ReactNode }) {
  return (
    <Link
      to={{ pathname: '/', hash: `#${id}` }}
      className={className}
      onClick={(e) => {
        if (!document.getElementById(id)) return
        e.preventDefault()
        desplazarA(id)
      }}
    >
      {children}
    </Link>
  )
}
