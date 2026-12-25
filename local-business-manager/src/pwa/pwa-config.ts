import type { ManifestOptions, VitePWAOptions } from 'vite-plugin-pwa'

export const PWA_THEME_COLOR = '#0b1120'
export const PWA_BACKGROUND_COLOR = '#0b1120'

export const PWA_ICONS: NonNullable<ManifestOptions['icons']> = [
  {
    src: '/icons/icon-192.png',
    sizes: '192x192',
    type: 'image/png',
    purpose: 'any',
  },
  {
    src: '/icons/icon-512.png',
    sizes: '512x512',
    type: 'image/png',
    purpose: 'any',
  },
  {
    src: '/icons/icon-maskable-192.png',
    sizes: '192x192',
    type: 'image/png',
    purpose: 'maskable',
  },
  {
    src: '/icons/icon-maskable-512.png',
    sizes: '512x512',
    type: 'image/png',
    purpose: 'maskable',
  },
]

export const pwaManifest: Partial<ManifestOptions> = {
  id: '/',
  name: 'Local Business Manager',
  short_name: 'Biz Manager',
  description:
    'Offline-first business manager for point of sale, inventory, expenses and salary tracking. All data stays in this browser.',
  start_url: '/',
  scope: '/',
  display: 'standalone',
  orientation: 'any',
  theme_color: PWA_THEME_COLOR,
  background_color: PWA_BACKGROUND_COLOR,
  categories: ['business', 'finance', 'productivity'],
  icons: PWA_ICONS,
}

/**
 * Prompt-based service worker registration: a new service worker waits until
 * the user explicitly chooses "Reload to update". Never auto-reloads mid-work.
 */
export const pwaPluginOptions: Partial<VitePWAOptions> = {
  registerType: 'prompt',
  injectRegister: null,
  includeAssets: ['favicon.svg', 'icons/*.png'],
  manifest: pwaManifest,
  workbox: {
    globPatterns: [
      '**/*.{js,css,html,ico,png,svg,woff2,webmanifest}',
    ],
    navigateFallback: 'index.html',
    cleanupOutdatedCaches: true,
    skipWaiting: false,
    clientsClaim: false,
  },
}
