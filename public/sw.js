/*
 * Service worker do BoraSamuca.
 * Objetivo: permitir a instalação como PWA e acelerar visitas repetidas
 * guardando os arquivos estáticos do app (JS, CSS, ícones).
 * Os conteúdos (destinos, rotas, artigos) NÃO são armazenados para uso
 * offline: sem conexão, o app avisa que não consegue carregar os dados.
 */
const CACHE = 'borasamuca-shell-v3'
const SHELL = ['/', '/manifest.webmanifest', '/icons/icon-192.png', '/favicon.png', '/brand/logo-grafico-claro.png', '/brand/logo-grafico-escuro.png', '/brand/nome-claro.png', '/brand/nome-escuro.png', '/topo.svg']

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (e) => {
  const req = e.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  if (url.origin !== self.location.origin) return

  // Navegação: rede primeiro, cache do shell como reserva.
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).catch(() => caches.match('/')))
    return
  }
  // Arquivos versionados do build: cache primeiro.
  if (url.pathname.startsWith('/assets/') || url.pathname.startsWith('/icons/')) {
    e.respondWith(
      caches.match(req).then((hit) => hit || fetch(req).then((res) => {
        const copy = res.clone()
        caches.open(CACHE).then((c) => c.put(req, copy))
        return res
      })),
    )
  }
})
