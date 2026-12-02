import { createRoot } from 'react-dom/client'
import App from './app.jsx'
import './styles/embedded.css'
import './index.css'
import './styles/flight.css'
import './styles/journey-showcase.css'

document.documentElement.classList.add('w-mod-js')
if ('ontouchstart' in window) document.documentElement.classList.add('w-mod-touch')

createRoot(document.getElementById('root')).render(<App />)
