import { describe, afterEach, it, expect } from 'vitest'
import { database, initDB } from '@/lib/database'

afterEach(async () => {
  // Keep the database open between tests; fake-indexeddb is in-memory only.
})

describe('LocalBusinessDB schema', () => {
  it('opens with version 1 and all 17 stores', async () => {
    await initDB()
    expect(database.verno).toBe(1)

    const storeNames = database.tables.map((t) => t.name).sort()
    expect(storeNames).toEqual([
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
  })

  it('has settings store with keyPath "key"', async () => {
    await initDB()
    const settingsTable = database.settings
    expect((settingsTable as { schema: { primKey: { keyPath: string } } }).schema.primKey.keyPath).toBe('key')
  })

  it('has sales store with unique receiptNumber and checkoutKey indexes', async () => {
    await initDB()
    const salesTable = database.sales
    const indexes = (salesTable as { schema: { indexes: { name: string }[] } }).schema.indexes.map((idx) => idx.name)
    expect(indexes).toContain('receiptNumber')
    expect(indexes).toContain('checkoutKey')
  })

  it('has stockMovements indexed by productId and createdAt', async () => {
    await initDB()
    const movementsTable = database.stockMovements
    const indexes = (movementsTable as { schema: { indexes: { name: string }[] } }).schema.indexes.map((idx) => idx.name)
    expect(indexes).toContain('productId')
    expect(indexes).toContain('createdAt')
  })

  it('has employees indexed by code (unique) and active', async () => {
    await initDB()
    const employeesTable = database.employees
    const indexes = (employeesTable as { schema: { indexes: { name: string }[] } }).schema.indexes.map((idx) => idx.name)
    expect(indexes).toContain('code')
    expect(indexes).toContain('active')
  })
})

describe('CRUD operations', () => {
  it('adds and retrieves a product', async () => {
    const id = await database.products.add({
      id: 'prod-1',
      sku: 'SKU-001',
      barcode: '123456789',
      name: 'Test Product',
      categoryId: 'cat-1',
      costMinor: 500,
      priceMinor: 1200,
      active: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    })
    expect(id).toBe('prod-1')

    const product = await database.products.get('prod-1')
    expect(product?.name).toBe('Test Product')
    expect(product?.priceMinor).toBe(1200)
  })

  it('adds and retrieves a sale with line items atomically', async () => {
    const saleId = 'sale-1'
    await database.transaction('rw', database.sales, database.saleItems, database.payments, database.stockMovements, async () => {
      await database.sales.add({
        id: saleId,
        receiptNumber: 'R-001',
        checkoutKey: 'ck-abc-123',
        status: 'completed',
        subtotalMinor: 1200,
        discountMinor: 0,
        taxMinor: 60,
        totalMinor: 1260,
        createdAt: new Date().toISOString(),
      })
      await database.saleItems.add({
        id: 'si-1',
        saleId,
        productId: 'prod-1',
        qty: 2,
        priceMinor: 600,
        costMinor: 500,
        taxMinor: 60,
        discountMinor: 0,
      })
      await database.payments.add({
        id: 'pay-1',
        saleId,
        method: 'cash',
        amountMinor: 1260,
        createdAt: new Date().toISOString(),
      })
      await database.stockMovements.add({
        id: 'sm-1',
        productId: 'prod-1',
        signedQty: -2,
        reason: 'sale',
        referenceId: saleId,
        createdAt: new Date().toISOString(),
      })
    })

    const sale = await database.sales.get(saleId)
    expect(sale?.totalMinor).toBe(1260)

    const items = await database.saleItems.where('saleId').equals(saleId).toArray()
    expect(items.length).toBe(1)
    expect(items[0]?.qty).toBe(2)

    const payment = await database.payments.where('saleId').equals(saleId).toArray()
    expect(payment.length).toBe(1)
    expect(payment[0]?.amountMinor).toBe(1260)

    const movement = await database.stockMovements.where('referenceId').equals(saleId).toArray()
    expect(movement.length).toBe(1)
    expect(movement[0]?.signedQty).toBe(-2)
  })

  it('prevents duplicate checkoutKey', async () => {
    await database.sales.add({
      id: 'sale-dup',
      receiptNumber: 'R-DUP',
      checkoutKey: 'ck-duplicate',
      status: 'completed',
      subtotalMinor: 100,
      discountMinor: 0,
      taxMinor: 5,
      totalMinor: 105,
      createdAt: new Date().toISOString(),
    })

    await expect(
      database.sales.add({
        id: 'sale-dup-2',
        receiptNumber: 'R-DUP-2',
        checkoutKey: 'ck-duplicate',
        status: 'completed',
        subtotalMinor: 200,
        discountMinor: 0,
        taxMinor: 10,
        totalMinor: 210,
        createdAt: new Date().toISOString(),
      }),
    ).rejects.toThrow()
  })

  it('records persist across database close and reopen', async () => {
    await database.close()
    await initDB()

    const product = await database.products.get('prod-1')
    expect(product?.name).toBe('Test Product')

    const sale = await database.sales.get('sale-1')
    expect(sale?.totalMinor).toBe(1260)
  })
})