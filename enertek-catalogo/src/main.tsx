import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { CatalogoProvider } from './catalogo/CatalogoContext'
import { QuoteDrawer } from './cotizacion/QuoteDrawer'
import { CotizacionProvider } from './cotizacion/CotizacionContext'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <CatalogoProvider>
      <CotizacionProvider>
        <App />
        <QuoteDrawer />
      </CotizacionProvider>
    </CatalogoProvider>
  </StrictMode>,
)
