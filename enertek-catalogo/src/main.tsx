import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { CatalogoProvider } from './catalogo/CatalogoContext'
import { CotizacionProvider } from './cotizacion/CotizacionContext'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <CatalogoProvider>
      <CotizacionProvider>
        <App />
      </CotizacionProvider>
    </CatalogoProvider>
  </StrictMode>,
)
