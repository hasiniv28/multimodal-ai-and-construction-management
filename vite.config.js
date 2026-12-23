import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite configuration for ConstructIQ (Team InfraMind)
// Proxies /api requests to the local Express backend so API keys stay server-side.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    open: true,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
});
