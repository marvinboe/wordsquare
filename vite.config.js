import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    svelte(),
    VitePWA({
      // New service worker takes over as soon as it's ready — no
      // "reload for updates" prompt (fine for a small game).
      registerType: 'autoUpdate',
      includeAssets: ['icons/*.png'],
      manifest: {
        name: 'Wordsquare',
        short_name: 'Wordsquare',
        description: 'Boggle word search game — 16 dice in a 4x4 grid.',
        lang: 'en',
        display: 'standalone', // no browser chrome when launched
        start_url: '/',
        scope: '/',
        theme_color: '#20262e', // matches the board background
        background_color: '#20262e', // splash screen color
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          {
            src: '/icons/maskable-icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        // Precache the whole build — the app is small and fully offline
        // once loaded.
        globPatterns: ['**/*.{js,css,html,png,svg,ico,woff2}'],
      },
    }),
  ],
});