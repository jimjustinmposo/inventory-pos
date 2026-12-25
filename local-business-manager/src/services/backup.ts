import { database } from '@/lib/database'
import type { Table } from 'dexie'

// Magic value that identifies a valid Local Business Manager backup file.
export const BACKUP_MAGIC = 'LBM-BACKUP'
export const BACKUP_FORMAT_VERSION = 1

// All stores that participate in backup/restore, in dependency-safe order.
export const BACKUP_STORES = [
  'products',
  'categories',
  'suppliers',
  'stockMovements',
  'sales',
  'saleItems',
  'payments',
  'refunds',
  'refundItems',
  'expenseCategories',
  'expenses',
  'employees',
  'payrollPeriods',
  'payrollEntries',
  'salaryAdvances',
  'salaryPayments',
  'auditLog',
  'settings',
] as const

export type BackupStoreName = (typeof BACKUP_STORES)[number]

// Shape of a validated backup file.
export interface BackupFile {
  magic: typeof BACKUP_MAGIC
  version: typeof BACKUP_FORMAT_VERSION
  schemaVersion: number
  exportedAt: string
  data: Record<BackupStoreName, unknown[]>
  counts: Record<BackupStoreName, number>
}

// Validation errors
export class BackupValidationError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'BackupValidationError'
  }
}

// ---------------------------------------------------------------------------
// Export
// ---------------------------------------------------------------------------

/** Export all stores to a validated backup file. Never modifies the database. */
export async function exportBackup(): Promise<BackupFile> {
  const data: Record<BackupStoreName, unknown[]> = {} as Record<BackupStoreName, unknown[]>
  const counts: Record<BackupStoreName, number> = {} as Record<BackupStoreName, number>

  for (const storeName of BACKUP_STORES) {
    const table = (database as unknown as Record<string, Table<unknown, string>>)[storeName]
    const records = await table.toArray()
    data[storeName] = records
    counts[storeName] = records.length
  }

  return {
    magic: BACKUP_MAGIC,
    version: BACKUP_FORMAT_VERSION,
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    data,
    counts,
  }
}

/** Serialize a backup file to a JSON string. */
export function serializeBackup(backup: BackupFile): string {
  return JSON.stringify(backup, null, 2)
}

/** Serialize a backup file to a Blob (for download). */
export function backupToBlob(backup: BackupFile): Blob {
  return new Blob([serializeBackup(backup)], { type: 'application/json' })
}

/** Trigger a browser download of the backup file. */
export function downloadBackup(backup: BackupFile, fileName?: string): void {
  const blob = backupToBlob(backup)
  const url = URL.createObjectURL(blob)
  const name = fileName ?? `lbm-backup-${new Date().toISOString().slice(0, 10)}.json`
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.length > 0
}

function validateBackupStructure(raw: unknown): asserts raw is BackupFile {
  if (!isPlainObject(raw)) {
    throw new BackupValidationError('Backup file must be a JSON object')
  }

  const b = raw as unknown as BackupFile

  if (b.magic !== BACKUP_MAGIC) {
    throw new BackupValidationError('Invalid backup magic — not a Local Business Manager backup')
  }

  if (b.version !== BACKUP_FORMAT_VERSION) {
    throw new BackupValidationError(
      `Unsupported backup format version: ${b.version}`,
    )
  }

  if (!isNonEmptyString(b.exportedAt)) {
    throw new BackupValidationError('Backup missing exportedAt timestamp')
  }

  if (typeof b.schemaVersion !== 'number') {
    throw new BackupValidationError('Backup missing schemaVersion')
  }

  if (!isPlainObject(b.data)) {
    throw new BackupValidationError('Backup data must be an object')
  }

  if (!isPlainObject(b.counts)) {
    throw new BackupValidationError('Backup counts must be an object')
  }

  // Every expected store must be present in data and counts
  for (const storeName of BACKUP_STORES) {
    if (!(storeName in b.data)) {
      throw new BackupValidationError(`Backup missing store: ${storeName}`)
    }
    if (!(storeName in b.counts)) {
      throw new BackupValidationError(`Backup missing count for store: ${storeName}`)
    }
    if (!Array.isArray(b.data[storeName])) {
      throw new BackupValidationError(`Backup store ${storeName} data must be an array`)
    }
    if (typeof b.counts[storeName] !== 'number') {
      throw new BackupValidationError(`Backup count for ${storeName} must be a number`)
    }
    if (b.data[storeName].length !== b.counts[storeName]) {
      throw new BackupValidationError(
        `Backup count mismatch for ${storeName}`,
      )
    }
  }
}

/** Parse and validate a backup file from a string. Throws BackupValidationError on failure. */
export function parseAndValidateBackup(json: string): BackupFile {
  let raw: unknown
  try {
    raw = JSON.parse(json)
  } catch (cause) {
    throw new BackupValidationError(`Invalid JSON: ${(cause as Error).message}`)
  }
  validateBackupStructure(raw)
  return raw as BackupFile
}

/** Parse and validate a backup file from a File object. */
export async function parseAndValidateBackupFile(file: File): Promise<BackupFile> {
  const text = await file.text()
  return parseAndValidateBackup(text)
}

// ---------------------------------------------------------------------------
// Restore
// ---------------------------------------------------------------------------

/** Restore a validated backup into the database atomically.
 *
 * Validation happens before any writes. All writes occur inside a single
 * Dexie transaction across all affected stores, so a failure leaves the
 * existing database intact. Existing records are preserved; records from
 * the backup are upserted by key.
 */
export async function restoreBackup(backup: BackupFile): Promise<void> {
  // Build the table references in the same order as BACKUP_STORES so the
  // Dexie transaction acquires locks in a consistent order.
  const tables = BACKUP_STORES.map(
    (name) =>
      (database as unknown as Record<string, Table<unknown, string>>)[name],
  )

  await (database as unknown as { transaction: (...args: unknown[]) => Promise<void> }).transaction('rw', ...tables, async () => {
    for (let i = 0; i < BACKUP_STORES.length; i++) {
      const storeName = BACKUP_STORES[i]
      const records = backup.data[storeName] as unknown[]
      await tables[i].bulkPut(records)
    }
  })
}

/** Restore from a File object with full validation. Throws on invalid input. */
export async function restoreBackupFile(file: File): Promise<void> {
  const backup = await parseAndValidateBackupFile(file)
  await restoreBackup(backup)
}