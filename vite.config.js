import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// The browser only talks to Vite, which forwards API calls to Spring Boot,
// so the web service needs no CORS change. changeOrigin must stay false:
// Spring then sees a same-origin request and accepts POST and DELETE.
const proxy = {
  '/tictactoeserver': { target: 'http://localhost:8081', changeOrigin: false, ws: true },
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: { proxy },
  preview: { proxy },
})
