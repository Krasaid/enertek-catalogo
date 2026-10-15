import { CategoriasBarra } from '../components/CategoriasBarra'
import { Catalogo } from '../components/Catalogo'
import { ComoCotizar } from '../components/ComoCotizar'
import { Portada } from '../components/Portada'

/** Portada compacta, categorías, catálogo (protagonista) y explicación de cómo cotizar. */
export function LandingPage() {
  return (
    <>
      <Portada />
      <CategoriasBarra />
      <section id="catalogo" aria-label="Catálogo de productos">
        <Catalogo />
      </section>
      <ComoCotizar />
    </>
  )
}
