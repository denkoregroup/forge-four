import { createRoot } from 'react-dom/client'
import App from './App'
import AuthGate from './AuthGate'
import '@fontsource/barlow/400.css'
import '@fontsource/barlow/600.css'
import '@fontsource/barlow/700.css'
import '@fontsource/barlow-condensed/800.css'
import './index.css'

createRoot(document.getElementById('root')!).render(<AuthGate><App /></AuthGate>)
