// Persistent storage and storage status helpers.
// Uses the StorageManager API (navigator.storage) when available.
// Never modifies IndexedDB — only reads storage estimates and requests persistence.

export interface StorageStatus {
  /** Whether persistent storage has been granted for this origin. */
  persistent: boolean
  /** Estimated usage in bytes. */
  usage: number
  /** Estimated quota in bytes. */
  quota: number
  /** Usage as a fraction of quota (0–1). */
  usageRatio: number
  /** Whether the StorageManager API is available in this browser. */
  supported: boolean
}

const EMPTY_STATUS: StorageStatus = {
  persistent: false,
  usage: 0,
  quota: 0,
  usageRatio: 0,
  supported: false,
}

/** Read current storage status. Safe to call repeatedly. */
export async function getStorageStatus(): Promise<StorageStatus> {
  if (typeof navigator === 'undefined' || !('storage' in navigator)) {
    return EMPTY_STATUS
  }

  const storage = navigator.storage as StorageManager & { persist?: () => Promise<boolean> }

  let persistent = false
  try {
    if (typeof storage.persisted === 'function') {
      persistent = await storage.persisted()
    }
  } catch {
    persistent = false
  }

  let usage = 0
  let quota = 0
  try {
    const estimate = await storage.estimate()
    usage = estimate.usage ?? 0
    quota = estimate.quota ?? 0
  } catch {
    usage = 0
    quota = 0
  }

  return {
    persistent,
    usage,
    quota,
    usageRatio: quota > 0 ? usage / quota : 0,
    supported: true,
  }
}

/** Request persistent storage for this origin.
 *
 * Returns true if persistence was granted. Browsers may deny the request
 * based on storage pressure, user settings, or incognito mode.
 * Never throws — returns false on failure.
 */
export async function requestPersistentStorage(): Promise<boolean> {
  if (typeof navigator === 'undefined' || !('storage' in navigator)) {
    return false
  }

  const storage = navigator.storage as StorageManager & { persist?: () => Promise<boolean> }
  if (!storage || typeof storage.persist !== 'function') {
    return false
  }

  try {
    return await storage.persist()
  } catch {
    return false
  }
}

/** Human-readable byte size. */
export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${(bytes / Math.pow(k, i)).toFixed(2)} ${sizes[i]}`
}

/** Check if storage is getting full (above 90% of quota). */
export function isStorageNearLimit(status: StorageStatus): boolean {
  return status.supported && status.usageRatio >= 0.9
}