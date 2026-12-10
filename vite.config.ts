import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('leaflet')) return 'map'
            if (id.includes('@tiptap') || id.includes('prosemirror')) return 'editor'
            if (id.includes('@supabase')) return 'supabase'
          }
        },
      },
    },
  },
})
