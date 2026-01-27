import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true,
    allowedHosts: ['.tuna.am'],
    proxy: {
      '/api': {
        target: 'https://api.1xpixelbattle.ru',
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path,
        ws: true, // Enable WebSocket proxying
      },
    },
  },
});
