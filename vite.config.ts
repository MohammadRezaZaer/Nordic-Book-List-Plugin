import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path';

// https://vite.dev/config/
export default defineConfig({
  base: './',

  plugins: [react(),tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },

  build: {
    outDir: path.resolve(__dirname, 'dist/assets'),
    emptyOutDir: true,
    rollupOptions: {

      input: path.resolve(__dirname, 'src/main.tsx'),
      output: { format: 'iife',entryFileNames: 'index.js', assetFileNames: 'index.css' }
    }
  }
})
