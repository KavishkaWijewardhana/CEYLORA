import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';

function preloadHeroImagePlugin() {
  return {
    name: 'preload-ceylora-hero-image',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        let heroHref = '/src/assets/images/sigiriya-hero.jpg';
        if (ctx.bundle) {
          const assetKey = Object.keys(ctx.bundle).find((key) =>
            /sigiriya-hero.*\.(jpg|jpeg|webp|png)$/i.test(key)
          );
          if (assetKey) {
            heroHref = `/${assetKey}`;
          }
        }
        return [
          {
            tag: 'link',
            attrs: {
              rel: 'preload',
              as: 'image',
              href: heroHref,
              fetchpriority: 'high',
            },
            injectTo: 'head',
          },
        ];
      },
    },
  };
}

export default defineConfig({
  plugins: [react(), preloadHeroImagePlugin()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'charts-vendor': ['recharts'],
          'motion-vendor': ['framer-motion'],
        },
      },
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
});
