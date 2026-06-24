import { defineConfig } from 'vite';

// Base path suitable for static hosting (Vercel, Netlify, GitHub Pages).
// Use '/' for root deployments (Vercel/Netlify) or set the VITE_BASE env var
// to a subpath when deploying to GitHub Pages (e.g. '/bablu-shop/').
export default defineConfig({
  base: process.env.VITE_BASE || '/',
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    // Produce source maps for easier debugging of the deployed bundle
    sourcemap: false,
  },
  server: {
    port: 5173,
    open: true,
  },
});
