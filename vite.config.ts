import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  root: '.',
  publicDir: 'public',
  resolve: {
    alias: {
      '@components': resolve(__dirname, 'src/components'),
      '@services': resolve(__dirname, 'src/services'),
      '@utils': resolve(__dirname, 'src/utils'),
      '@state': resolve(__dirname, 'src/state'),
      '@': resolve(__dirname, 'src'),
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
    // Serve index.html for all non-asset paths so the SPA router handles /login etc.
    historyApiFallback: true,
  },
  build: {
    outDir: 'dist/client',
    sourcemap: true,
  },
  // Prevent server-only packages from being accidentally bundled into the frontend
  optimizeDeps: {
    exclude: ['@sendgrid/mail', 'stripe', 'express', 'express-rate-limit', 'cors', 'nodemailer'],
  },
  ssr: {
    noExternal: [],
  },
});
