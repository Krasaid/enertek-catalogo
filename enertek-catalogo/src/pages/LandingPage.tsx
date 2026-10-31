import { Navigate, useLocation } from 'react-router-dom'
import { CategoriasBarra } from '../components/CategoriasBarra'
import { ComoCotizar } from '../components/ComoCotizar'
import { DetalleDesdeUrl } from '../components/DetalleDesdeUrl'
import { DondeEncontrarnos } from '../components/DondeEncontrarnos'
import { Portada } from '../components/Portada'
import { QuienesSomos } from '../components/QuienesSomos'
import { VistaPrevia } from '../components/VistaPrevia'

/** Parámetros de filtro que antes se aplicaban en el inicio y ahora viven en /catalogo. */
const PARAMS_DE_FILTRO = ['categoria', 'marca', 'conector', 'q']

/**
 * Inicio: portada, categorías, vista previa (hasta 8 productos), cómo cotizar y quiénes somos.
 * El catálogo completo está en /catalogo; los enlaces antiguos (/#catalogo, /?q=…) se redirigen allí.
 */
export function LandingPage() {
  const { search, hash } = useLocation()
  const params = new URLSearchParams(search)
  if (hash === '#catalogo' || PARAMS_DE_FILTRO.some((k) => params.has(k))) {
    return <Navigate to={{ pathname: '/catalogo', search }} replace />
  }

  return (
    <>
      <Portada />
      <CategoriasBarra modo="enlaces" />
      <VistaPrevia />
      <ComoCotizar />
      <QuienesSomos />
      <DondeEncontrarnos />
      <DetalleDesdeUrl />
    </>
  )
}
