import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HelmetProvider } from 'react-helmet-async'
import App from './App'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HelmetProvider>
      <App />
    </HelmetProvider>
  </StrictMode>,
)

// PWA: registra o service worker apenas em produção.
// Na pré-visualização, caixas de confirmação do navegador são bloqueadas: confirma automaticamente.
if (import.meta.env.VITE_PREVIEW === '1') {
  window.confirm = () => true
  window.prompt = (_m?: string, d?: string) => d ?? ''
}

if ('serviceWorker' in navigator && import.meta.env.PROD && import.meta.env.VITE_PREVIEW !== '1') {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => { /* instalação opcional */ })
  })
}
