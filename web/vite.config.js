import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const apiTarget = process.env.API_PROXY_TARGET || 'http://localhost:4000';
const previewMode = process.env.BASE44_PREVIEW_MODE === '1';

// The preview proxy reaches the dev server through the sandbox host domain,
// which rotates whenever the environment is recreated. Extend the allowlist
// with that wildcard only while running in the sandbox preview.
const allowedHosts = [];
if (previewMode && process.env.BASE44_SANDBOX_HOST_DOMAIN) {
  allowedHosts.push(`.${process.env.BASE44_SANDBOX_HOST_DOMAIN}`);
}

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 3000,
    strictPort: true,
    allowedHosts: allowedHosts.length ? allowedHosts : undefined,
    watch: previewMode ? { usePolling: true, interval: 400 } : undefined,
    proxy: {
      '/api': { target: apiTarget, changeOrigin: false },
      '/uploads': { target: apiTarget, changeOrigin: false },
    },
  },
  build: { sourcemap: false, chunkSizeWarningLimit: 900 },
});
