import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: '/player/',   // ✅ Important: match the subfolder path
  plugins: [react()],
});