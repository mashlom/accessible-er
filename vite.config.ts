import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// The site is served from the ROOT of a custom domain
// (https://accessible-er.mashlom.me — see public/CNAME), both locally and
// on GitHub Pages, so the base stays '/'.
// HashRouter is used so client-side routing works without server rewrites.
export default defineConfig({
  base: '/',
  plugins: [
    react(),
    // An installable app that works without a connection (Laniado feedback):
    // the app itself (code, texts, small pictures) is saved on the first visit;
    // a world's big pictures are saved the first time the child opens it.
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/apple-touch-icon.png'],
      manifest: {
        name: 'מה שלומי? · מסע במלר״ד',
        short_name: 'מה שלומי?',
        description: 'ביקור במיון הילדים, צעד אחר צעד',
        lang: 'he',
        dir: 'rtl',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        background_color: '#f7faf9',
        theme_color: '#6f4691',
        icons: [
          { src: '/icons/app-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/app-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icons/app-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,woff2}', 'icons/*.png', 'hard-cards/**/*', 'procedures/**/*', 'welcome/**/*'],
        globIgnores: ['worlds/**', 'anim/**', 'discharge/**'],
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
        navigateFallback: '/index.html',
        runtimeCaching: [
          {
            // world pictures, animations and the going-home pictures: kept once seen
            urlPattern: ({ url }) => /^\/(worlds|anim|discharge)\//.test(url.pathname),
            handler: 'CacheFirst',
            options: {
              cacheName: 'pictures',
              expiration: { maxEntries: 600, maxAgeSeconds: 60 * 60 * 24 * 60 },
            },
          },
        ],
      },
    }),
  ],
  css: {
    modules: {
      // Every class in a *.module.css is namespaced by its file:
      // `.card` in story.module.css becomes `story-module__card__x7Kq2`, so two
      // files can use the same class name without touching each other.
      generateScopedName: '[name]__[local]__[hash:base64:5]',
    },
  },
})
