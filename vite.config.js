import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import adminPlugin from './scripts/admin-vite-plugin.mjs'

// https://vite.dev/config/
export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react(), adminPlugin()],
  // Two pages: the public site (index.html) and the staff admin (admin/index.html -> /admin).
  // The SSR build (used for prerendering) only needs its own entry.
  build: isSsrBuild ? {} : {
    rolldownOptions: {
      input: {
        main: 'index.html',
        admin: 'admin/index.html'
      }
    }
  }
}))
