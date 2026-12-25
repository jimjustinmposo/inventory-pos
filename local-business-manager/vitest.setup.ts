import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'
import { indexedDB as fakeIndexedDB } from 'fake-indexeddb'

// Provide a fake IndexedDB so Dexie can be tested in jsdom.
// This must run before any test file imports @/lib/database.
;(globalThis as { indexedDB?: unknown }).indexedDB = fakeIndexedDB
;(typeof window !== 'undefined' ? window : globalThis).indexedDB = fakeIndexedDB

afterEach(() => {
  cleanup()
  localStorage.clear()
})

// Radix UI primitives rely on a few DOM APIs that jsdom does not implement.
if (!Element.prototype.hasPointerCapture) {
  Element.prototype.hasPointerCapture = () => false
}
if (!Element.prototype.setPointerCapture) {
  Element.prototype.setPointerCapture = () => {}
}
if (!Element.prototype.releasePointerCapture) {
  Element.prototype.releasePointerCapture = () => {}
}
if (!Element.prototype.scrollIntoView) {
  Element.prototype.scrollIntoView = () => {}
}
