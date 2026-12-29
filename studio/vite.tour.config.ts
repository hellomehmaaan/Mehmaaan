import { readFileSync } from 'node:fs'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

/** Build for the website tours (see tour/README.md): in-memory storage, and no entries added to the Back button. */
const tour = (): Plugin => ({
  name: 'mehmaaan-tour',
  enforce: 'pre',
  transformIndexHtml: { order: 'pre', handler: html => html.replace('<!--memory-storage-->', () => `<script>${readFileSync('../tour/memory-storage.js', 'utf8')}</script>`) },
  transform(code, id) {
    if (!id.endsWith('/src/App.tsx')) return
    const from = 'location.hash = r;'
    if (!code.includes(from)) throw new Error('studio/src/App.tsx: the tour build expects "' + from + '"')
    return code.replace(from, "location.replace(location.pathname + '#' + r);")
  },
})
export default defineConfig({
  plugins: [tour(), react(), tailwindcss(), viteSingleFile()],
  build: { outDir: 'dist-tour', rollupOptions: { input: 'tour.html' } },
})
