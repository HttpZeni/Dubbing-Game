import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      "/clipify": "http://localhost:8000",
      "/get-random-clip": "http://localhost:8000",
      "/upload-clip": "http://localhost:8000",
      "/create-lobby": "http://localhost:8000",
      "/get-host": "http://localhost:8000",
      "/disconnect": "http://localhost:8000",
      "/ws": { target: "ws://localhost:8000", ws: true },
    },
  },
})