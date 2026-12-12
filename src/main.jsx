// Bootstrap va primero: los CSS se aplican en el orden en que se importan, y los
// estilos propios (index.css y los que importa cada componente) deben ir después
// para tener prioridad y mantener el diseño de la tienda
import 'bootstrap/dist/css/bootstrap.min.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import App from './App'
import './index.css'
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
)
