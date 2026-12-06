import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  // Served from the root of Firebase Hosting: https://cali-crib.web.app
  base: '/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg', 'apple-touch-icon.png'],
      // Firebase's sign-in helper lives at /__/auth/*: never answer it with the cached app shell.
      workbox: { navigateFallbackDenylist: [/^\/__\//] },
      manifest: {
        name: 'CaliCrib',
        short_name: 'CaliCrib',
        description: 'Daily military calisthenics at home — no equipment, four tiers, military-style tests.',
        theme_color: '#0b0d10',
        background_color: '#0b0d10',
        display: 'standalone',
        orientation: 'portrait',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
});
