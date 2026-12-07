import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The browser only ever talks to :5173; Vite forwards API and OAuth paths to Spring Boot.
// Host header is kept (changeOrigin false) so Google redirects back to http://localhost:5173.
const backend = 'http://localhost:8080';
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': backend,
      '/oauth2': backend,
      '/login/oauth2': backend,
    },
  },
});
