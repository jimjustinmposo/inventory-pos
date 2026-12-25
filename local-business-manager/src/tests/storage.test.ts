import { describe, it, expect, vi, beforeEach } from 'vitest'
import {
  getStorageStatus,
  requestPersistentStorage,
  formatBytes,
  isStorageNearLimit,
  type StorageStatus,
} from '@/services/storage'

describe('Storage status', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('returns a status object with all fields', async () => {
    const status = await getStorageStatus()
    expect(status).toMatchObject({
      persistent: expect.any(Boolean),
      usage: expect.any(Number),
      quota: expect.any(Number),
      usageRatio: expect.any(Number),
      supported: expect.any(Boolean),
    })
  })

  it('returns supported false when StorageManager unavailable', async () => {
    const origStorage = (navigator as any).storage
    delete (navigator as any).storage
    try {
      const status = await getStorageStatus()
      expect(status.supported).toBe(false)
      expect(status.persistent).toBe(false)
      expect(status.usageRatio).toBe(0)
    } finally {
      ;(navigator as any).storage = origStorage
    }
  })

  it('requestPersistentStorage returns a boolean', async () => {
    const result = await requestPersistentStorage()
    expect(typeof result).toBe('boolean')
  })

  it('requestPersistentStorage returns false when API unavailable', async () => {
    const origStorage = (navigator as any).storage
    ;(navigator as any).storage = {}
    try {
      const result = await requestPersistentStorage()
      expect(result).toBe(false)
    } finally {
      ;(navigator as any).storage = origStorage
    }
  })
})

describe('formatBytes', () => {
  it('formats zero bytes', () => {
    expect(formatBytes(0)).toBe('0 B')
  })

  it('formats bytes', () => {
    expect(formatBytes(1024)).toBe('1.00 KB')
    expect(formatBytes(1048576)).toBe('1.00 MB')
    expect(formatBytes(1073741824)).toBe('1.00 GB')
  })

  it('formats fractional values', () => {
    expect(formatBytes(1536)).toBe('1.50 KB')
  })
})

describe('isStorageNearLimit', () => {
  it('returns true when usage ratio >= 0.9', () => {
    const status: StorageStatus = {
      persistent: false,
      usage: 900,
      quota: 1000,
      usageRatio: 0.9,
      supported: true,
    }
    expect(isStorageNearLimit(status)).toBe(true)
  })

  it('returns false when usage ratio < 0.9', () => {
    const status: StorageStatus = {
      persistent: false,
      usage: 500,
      quota: 1000,
      usageRatio: 0.5,
      supported: true,
    }
    expect(isStorageNearLimit(status)).toBe(false)
  })

  it('returns false when not supported', () => {
    const status: StorageStatus = {
      persistent: false,
      usage: 0,
      quota: 0,
      usageRatio: 0,
      supported: false,
    }
    expect(isStorageNearLimit(status)).toBe(false)
  })
})