import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { expect, test } from '@playwright/test'

test.describe.configure({ mode: 'serial' })

interface ManifestIcon {
  src: string
  sizes: string
  type: string
  purpose?: string
}

test('serves an installable manifest, icons and an active service worker', async ({
  page,
  request,
}) => {
  const consoleErrors: string[] = []
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text())
  })

  await page.goto('/')
  await expect(
    page.getByRole('heading', { level: 1, name: 'Dashboard' }),
  ).toBeVisible()

  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute(
    'href',
    '/manifest.webmanifest',
  )

  const manifestResponse = await request.get('/manifest.webmanifest')
  expect(manifestResponse.ok()).toBe(true)
  const manifest = await manifestResponse.json()
  expect(manifest.name).toBe('Local Business Manager')
  expect(manifest.short_name).toBeTruthy()
  expect(manifest.start_url).toBe('/')
  expect(manifest.scope).toBe('/')
  expect(manifest.display).toBe('standalone')
  expect(manifest.theme_color).toBe('#0b1120')
  expect(manifest.background_color).toBe('#0b1120')

  expect(Array.isArray(manifest.icons)).toBe(true)
  const icons = manifest.icons as ManifestIcon[]
  for (const sizes of ['192x192', '512x512']) {
    expect(
      icons.some(
        (icon) =>
          icon.sizes === sizes &&
          (icon.purpose ?? 'any').split(' ').includes('any'),
      ),
    ).toBe(true)
    expect(
      icons.some(
        (icon) =>
          icon.sizes === sizes &&
          (icon.purpose ?? '').split(' ').includes('maskable'),
      ),
    ).toBe(true)
  }

  for (const icon of icons) {
    const iconResponse = await request.get(icon.src)
    expect(iconResponse.ok()).toBe(true)
    expect(iconResponse.headers()['content-type'] ?? '').toContain('image/png')
  }

  const swState = await page.evaluate(async () => {
    if (!('serviceWorker' in navigator)) return null
    const registration = await navigator.serviceWorker.ready
    return {
      active: Boolean(registration.active),
      scriptURL: registration.active?.scriptURL ?? null,
    }
  })
  expect(swState?.active).toBe(true)
  expect(swState?.scriptURL).toMatch(/\/sw\.js$/)

  await expect(
    page.getByRole('status', { name: 'Offline ready' }),
  ).toBeVisible({ timeout: 15_000 })
  expect(consoleErrors).toEqual([])
})

test('reloads, navigates and serves deep links offline from the cached app shell', async ({
  page,
  context,
}) => {
  await page.goto('/')
  await expect(
    page.getByRole('heading', { level: 1, name: 'Dashboard' }),
  ).toBeVisible()

  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  await expect(
    page.getByRole('status', { name: 'Offline ready' }),
  ).toBeVisible({ timeout: 15_000 })

  const origin = new URL(page.url()).origin
  const externalRequests: string[] = []
  context.on('request', (request) => {
    const url = request.url()
    if (/^https?:/.test(url) && new URL(url).origin !== origin) {
      externalRequests.push(url)
    }
  })

  await context.setOffline(true)
  await page.reload({ waitUntil: 'load' })

  await expect(
    page.getByRole('heading', { level: 1, name: 'Dashboard' }),
  ).toBeVisible()
  await expect(
    page.getByRole('status', { name: 'Offline · working locally' }),
  ).toBeVisible()

  const nav = page.getByRole('navigation', { name: 'Primary' })
  await nav.getByRole('link', { name: 'Inventory' }).click()
  await expect(
    page.getByRole('heading', { level: 1, name: 'Inventory' }),
  ).toBeVisible()

  // A fresh navigation to a nested route must also be served by the SW fallback.
  const deepLinkPage = await context.newPage()
  await deepLinkPage.goto(new URL('/reports', page.url()).toString(), {
    waitUntil: 'load',
  })
  await expect(
    deepLinkPage.getByRole('heading', { level: 1, name: 'Reports' }),
  ).toBeVisible()
  await deepLinkPage.close()

  expect(externalRequests).toEqual([])

  await context.setOffline(false)
  await expect(
    page.getByRole('status', { name: 'Offline ready' }),
  ).toBeVisible()
})

test('prompts for a service worker update and reloads only after confirmation', async ({
  page,
}) => {
  await page.goto('/')
  await expect(
    page.getByRole('heading', { level: 1, name: 'Dashboard' }),
  ).toBeVisible()
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  await expect(
    page.getByRole('status', { name: 'Offline ready' }),
  ).toBeVisible({ timeout: 15_000 })

  const swPath = resolve(process.cwd(), 'dist/sw.js')
  const original = readFileSync(swPath, 'utf8')

  try {
    // Simulate a new deployment by changing the generated service worker.
    writeFileSync(swPath, `${original}\n// e2e-update-${Date.now()}\n`)

    await page.evaluate(() => {
      ;(window as unknown as { __e2eMarker?: string }).__e2eMarker =
        'still-here'
    })
    await page.evaluate(async () => {
      const registration = await navigator.serviceWorker.getRegistration()
      await registration?.update()
    })

    await expect(
      page.getByRole('status', { name: 'Update available' }),
    ).toBeVisible({ timeout: 15_000 })

    // The waiting worker must not reload the page on its own.
    expect(
      await page.evaluate(
        () => (window as unknown as { __e2eMarker?: string }).__e2eMarker,
      ),
    ).toBe('still-here')
    await expect(
      page.getByRole('heading', { level: 1, name: 'Dashboard' }),
    ).toBeVisible()

    await Promise.all([
      page.waitForEvent('load'),
      page.getByRole('button', { name: 'Reload to update' }).click(),
    ])

    await expect(
      page.getByRole('heading', { level: 1, name: 'Dashboard' }),
    ).toBeVisible()
    expect(
      await page.evaluate(
        () => (window as unknown as { __e2eMarker?: string }).__e2eMarker,
      ),
    ).toBeUndefined()
    await expect(
      page.getByRole('status', { name: 'Update available' }),
    ).toHaveCount(0)
  } finally {
    writeFileSync(swPath, original)
  }
})
