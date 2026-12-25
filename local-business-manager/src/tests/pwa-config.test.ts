import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  PWA_ICONS,
  PWA_THEME_COLOR,
  pwaManifest,
  pwaPluginOptions,
} from '@/pwa/pwa-config'

const appRoot = process.cwd()

function readPngSize(file: string) {
  const bytes = readFileSync(file)
  expect(bytes.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a')
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) }
}

function publicPath(src: string) {
  return resolve(appRoot, 'public', src.replace(/^\//, ''))
}

describe('PWA manifest configuration', () => {
  it('defines an installable standalone manifest with required metadata', () => {
    expect(pwaManifest.name).toBe('Local Business Manager')
    expect(pwaManifest.short_name).toBeTruthy()
    expect(pwaManifest.start_url).toBe('/')
    expect(pwaManifest.scope).toBe('/')
    expect(pwaManifest.display).toBe('standalone')
    expect(pwaManifest.theme_color).toBe(PWA_THEME_COLOR)
    expect(pwaManifest.background_color).toBe(PWA_THEME_COLOR)
  })

  it('includes 192 and 512 icons for any and maskable purposes', () => {
    const sizesFor = (purpose: string) =>
      PWA_ICONS.filter((icon) => icon.purpose === purpose)
        .map((icon) => icon.sizes ?? '')
        .sort()

    expect(sizesFor('any')).toEqual(['192x192', '512x512'])
    expect(sizesFor('maskable')).toEqual(['192x192', '512x512'])
  })

  it('ships PNG icon files matching their declared sizes', () => {
    for (const icon of PWA_ICONS) {
      expect(icon.type).toBe('image/png')
      const file = publicPath(icon.src ?? '')
      expect(existsSync(file)).toBe(true)
      const size = readPngSize(file)
      const [width, height] = (icon.sizes ?? '').split('x').map(Number)
      expect(size).toEqual({ width, height })
    }

    const apple = readPngSize(
      resolve(appRoot, 'public/icons/apple-touch-icon.png'),
    )
    expect(apple).toEqual({ width: 180, height: 180 })
  })

  it('matches the index.html theme color and apple touch icon', () => {
    const html = readFileSync(resolve(appRoot, 'index.html'), 'utf8')
    expect(html).toContain(
      `name="theme-color" content="${pwaManifest.theme_color}"`,
    )
    expect(html).toContain('rel="apple-touch-icon"')
    expect(html).toContain('/icons/apple-touch-icon.png')
  })
})

describe('PWA plugin configuration', () => {
  it('uses prompt-based registration and never auto-reloads', () => {
    expect(pwaPluginOptions.registerType).toBe('prompt')
    expect(pwaPluginOptions.workbox?.skipWaiting).toBe(false)
    expect(pwaPluginOptions.workbox?.clientsClaim).toBe(false)
  })

  it('precaches the offline app shell including hashed fonts and icons', () => {
    const combined = (pwaPluginOptions.workbox?.globPatterns ?? []).join(' ')
    for (const extension of ['js', 'css', 'html', 'woff2', 'png', 'svg']) {
      expect(combined).toContain(extension)
    }
    expect(pwaPluginOptions.workbox?.navigateFallback).toBe('index.html')
    expect(pwaPluginOptions.workbox?.cleanupOutdatedCaches).toBe(true)
  })

  it('does not configure remote runtime caching or cloud URLs', () => {
    expect(pwaPluginOptions.workbox?.runtimeCaching).toBeUndefined()
    expect(JSON.stringify(pwaManifest)).not.toMatch(/https?:\/\//)
  })
})
