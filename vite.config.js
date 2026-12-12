import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.js',
    coverage: {
      // se mide solo el codigo de la aplicacion, no las pruebas
      include: ['src/**/*.{js,jsx}'],
      exclude: ['src/test/**', 'src/main.jsx']
    }
  }
})
