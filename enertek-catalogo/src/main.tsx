import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.tsx'
import { CatalogoProvider } from './catalogo/CatalogoContext'
import { QuoteDrawer } from './cotizacion/QuoteDrawer'
import { CotizacionProvider } from './cotizacion/CotizacionContext'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <CatalogoProvider>
        <CotizacionProvider>
          <App />
          <QuoteDrawer />
        </CotizacionProvider>
      </CatalogoProvider>
    </BrowserRouter>
  </StrictMode>,
)
