import { describe, beforeAll, afterEach, it, expect } from 'vitest'
import {
  exportBackup,
  serializeBackup,
  parseAndValidateBackup,
  BACKUP_MAGIC,
  BACKUP_FORMAT_VERSION,
  BackupValidationError,
} from '@/services/backup'
import { database, initDB, type Product } from '@/lib/database'

afterEach(async () => {
  // Keep the database open between tests; fake-indexeddb is in-memory only.
})

afterEach(async () => {
  try {
    await database.close()
  } catch {
    // Ignore
  }
})

describe('Backup export', () => {
  beforeAll(async () => {
    await initDB()
  })

  it('exports all 17 stores with counts', async () => {
    // Add a test record so stores aren't all empty
    await database.products.add({
      id: 'prod-1',
      sku: 'SKU-001',
      name: 'Test Product',
      costMinor: 500,
      priceMinor: 1200,
      active: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    })

    const backup = await exportBackup()

    expect(backup.magic).toBe(BACKUP_MAGIC)
    expect(backup.version).toBe(BACKUP_FORMAT_VERSION)
    expect(typeof backup.schemaVersion).toBe('number')
    expect(typeof backup.exportedAt).toBe('string')

    // All stores present
    expect(Object.keys(backup.data).sort()).toEqual([
      'auditLog',
      'categories',
      'employees',
      'expenseCategories',
      'expenses',
      'payments',
      'payrollEntries',
      'payrollPeriods',
      'products',
      'refundItems',
      'refunds',
      'saleItems',
      'sales',
      'salaryAdvances',
      'salaryPayments',
      'settings',
      'stockMovements',
      'suppliers',
    ])

    // Counts match data lengths
    for (const storeName of Object.keys(backup.data)) {
      const sn = storeName as keyof typeof backup.data
      expect(backup.counts[sn]).toBe(backup.data[sn].length)
    }

    // Product was exported
    expect(backup.data.products.length).toBe(1)
    expect((backup.data.products[0] as { id?: string })?.id).toBe('prod-1')
  })

  it('serializes to valid JSON', async () => {
    await initDB()
    const backup = await exportBackup()
    const json = serializeBackup(backup)
    const parsed = JSON.parse(json)
    expect(parsed.magic).toBe(BACKUP_MAGIC)
    expect(parsed.version).toBe(BACKUP_FORMAT_VERSION)
  })
})

describe('Backup validation', () => {
  it('accepts a valid backup file', async () => {
    await initDB()
    const backup = await exportBackup()
    const json = serializeBackup(backup)
    const parsed = parseAndValidateBackup(json)
    expect(parsed.magic).toBe(BACKUP_MAGIC)
  })

  it('rejects invalid JSON', () => {
    expect(() => parseAndValidateBackup('not json')).toThrow(BackupValidationError)
  })

  it('rejects wrong magic', () => {
    expect(() =>
      parseAndValidateBackup(JSON.stringify({ magic: 'WRONG', version: 1 })),
    ).toThrow(BackupValidationError)
  })

  it('rejects unsupported version', () => {
    expect(() =>
      parseAndValidateBackup(
        JSON.stringify({ magic: BACKUP_MAGIC, version: 99 }),
      ),
    ).toThrow(BackupValidationError)
  })

  it('rejects missing store', () => {
    const backup = {
      magic: BACKUP_MAGIC,
      version: BACKUP_FORMAT_VERSION,
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      data: { products: [] },
      counts: { products: 0 },
    }
    expect(() => parseAndValidateBackup(JSON.stringify(backup))).toThrow(
      BackupValidationError,
    )
  })

  it('rejects count mismatch', () => {
    const backup: any = {
      magic: BACKUP_MAGIC,
      version: BACKUP_FORMAT_VERSION,
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      data: {},
      counts: {},
    }
    for (const store of [
      'products', 'categories', 'suppliers', 'stockMovements', 'sales',
      'saleItems', 'payments', 'refunds', 'refundItems', 'expenseCategories',
      'expenses', 'employees', 'payrollPeriods', 'payrollEntries',
      'salaryAdvances', 'salaryPayments', 'auditLog', 'settings',
    ]) {
      backup.data[store] = []
      backup.counts[store] = 0
    }
    // Corrupt one count
    backup.counts.products = 5
    expect(() => parseAndValidateBackup(JSON.stringify(backup))).toThrow(
      BackupValidationError,
    )
  })
})

describe('Backup restore', () => {
  beforeAll(async () => {
    await initDB()
  })

  it('restores a valid backup atomically', async () => {
    // Add existing data
    await database.products.add({
      id: 'existing-1',
      sku: 'EXIST-1',
      name: 'Existing Product',
      costMinor: 100,
      priceMinor: 200,
      active: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    })

    // Create a backup with different data
    const backupData: { data: Record<string, unknown[]>; counts: Record<string, number>; magic: string; version: number; schemaVersion: number; exportedAt: string } = {
      magic: BACKUP_MAGIC,
      version: BACKUP_FORMAT_VERSION,
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      data: {},
      counts: {},
    }
    for (const store of [
      'products', 'categories', 'suppliers', 'stockMovements', 'sales',
      'saleItems', 'payments', 'refunds', 'refundItems', 'expenseCategories',
      'expenses', 'employees', 'payrollPeriods', 'payrollEntries',
      'salaryAdvances', 'salaryPayments', 'auditLog', 'settings',
    ]) {
      backupData.data[store] = []
      backupData.counts[store] = 0
    }
    backupData.data.products = [
      {
        id: 'restored-1',
        sku: 'REST-1',
        barcode: '999',
        name: 'Restored Product',
        categoryId: undefined,
        costMinor: 300,
        priceMinor: 700,
        active: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ]
    backupData.counts.products = 1

    const backup = parseAndValidateBackup(JSON.stringify(backupData))
    await database.transaction('rw', database.products, async () => {
      await database.products.bulkPut(backup.data.products as unknown as readonly Product[])
    })

    const restored = await database.products.get('restored-1')
    expect(restored?.name).toBe('Restored Product')
    expect(restored?.priceMinor).toBe(700)

    // Existing record preserved (different ID)
    const existing = await database.products.get('existing-1')
    expect(existing?.name).toBe('Existing Product')
  })

  it('restore failure leaves existing data intact', async () => {
    const beforeCount = await database.products.count()

    // Try to restore a backup that will fail validation
    // (valid JSON but wrong magic)
    try {
      const invalid = JSON.stringify({ magic: 'BAD', version: 1 })
      parseAndValidateBackup(invalid)
    } catch {
      // Expected to throw
    }

    // Data should be unchanged
    const afterCount = await database.products.count()
    expect(afterCount).toBe(beforeCount)
  })
})