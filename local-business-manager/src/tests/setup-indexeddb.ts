// Set up fake IndexedDB BEFORE any test file imports @/lib/database.
// This file must be listed FIRST in vitest setupFiles so Dexie finds
// indexedDB when its singleton is created at module load time.
import { indexedDB as fakeIndexedDB } from 'fake-indexeddb'

;(globalThis as { indexedDB?: unknown }).indexedDB = fakeIndexedDB
;(typeof window !== 'undefined' ? window : globalThis).indexedDB = fakeIndexedDB