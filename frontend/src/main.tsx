import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

function sincronizarTema() {
  const prefiereOscuro = window.matchMedia('(prefers-color-scheme: dark)')
  const aplicar = () => document.documentElement.classList.toggle('dark', prefiereOscuro.matches)
  aplicar()
  prefiereOscuro.addEventListener('change', aplicar)
}

sincronizarTema()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
