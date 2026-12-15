import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
<<<<<<< HEAD
export default defineConfig({ plugins: [react()] })
=======
// base './' permite publicar en cualquier hosting estático (GitHub Pages, Netlify, Vercel)
export default defineConfig({ base: './', plugins: [react()], test: { environment: 'node' } })
>>>>>>> origin/main
