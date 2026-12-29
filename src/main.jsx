import { createRoot } from 'react-dom/client'
import { Proveedor } from './estado.jsx'
import App from './App.jsx'
import './estilos.css'

createRoot(document.getElementById('raiz')).render(<Proveedor><App /></Proveedor>)
