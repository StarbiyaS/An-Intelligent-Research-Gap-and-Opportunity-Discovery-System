import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const target = env.VITE_API_BASE_URL || 'http://localhost:8080';
  return {
    plugins: [react(), tailwindcss()],
    server: {
      port: 5173,
      // Forward /api/* to the Spring Boot backend so the browser never makes a cross-origin call.
      proxy: {
        '/api': { target, changeOrigin: true, timeout: 20 * 60 * 1000, proxyTimeout: 20 * 60 * 1000 },
      },
    },
  };
});
