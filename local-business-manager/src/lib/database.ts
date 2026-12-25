import Dexie from 'dexie'

export interface Employee {
  id?: number
  name: string
  position: string
  baseSalary: number
  hireDate: Date
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

export interface SalaryEntry {
  id?: number
  employeeId: number
  periodStart: Date
  periodEnd: Date
  gross: number
  deductions: number
  advances: number
  net: number
  createdAt: Date
}

export interface Obligation {
  id?: number
  name: string
  amount: number
  type: 'advance' | 'deduction'
  isActive: boolean
  createdAt: Date
}

export interface Payment {
  id?: number | string
  employeeId?: number | string
  obligationId?: number
  amount?: number
  amountMinor?: number
  date: Date | string
  type: 'salary' | 'advance' | 'deduction' | 'cash' | 'card'
  referenceId?: number | string
  createdAt: Date | string
}

export interface Setting {
  key: string
  value: string
  updatedAt: Date
}

export interface Product {
  id?: string | number
  sku?: string
  name?: string
  priceMinor?: number
  stockQty?: number
  [key: string]: any
}

export interface Sale {
  id?: string | number
  [key: string]: any
}

export interface SaleItem {
  id?: string | number
  saleId?: string | number
  [key: string]: any
}

export interface StockMovement {
  id?: string | number
  referenceId?: string | number
  [key: string]: any
}

export class DB extends Dexie {
  employees!: Dexie.Table<Employee, number>
  salaryEntries!: Dexie.Table<SalaryEntry, number>
  obligations!: Dexie.Table<Obligation, number>
  payments!: Dexie.Table<Payment, number>
  settings!: Dexie.Table<Setting, string>
  products!: Dexie.Table<Product, string>
  sales!: Dexie.Table<Sale, string>
  saleItems!: Dexie.Table<SaleItem, string>
  stockMovements!: Dexie.Table<StockMovement, string>

  constructor(name: string) {
    super(name)
    this.version(1).stores({
      employees: '++id, name, isActive',
      salaryEntries: '++id, employeeId, periodStart',
      obligations: '++id, name, type',
      payments: '++id, employeeId, date, type',
      settings: 'key',
      products: 'id, sku',
      sales: 'id',
      saleItems: 'id, saleId',
      stockMovements: 'id, referenceId'
    })
  }
}

export const database = new DB('LocalBusinessManagerDB')

export async function initDB(): Promise<void> {
  await database.open()
  console.log('[db] Database initialized successfully')
}

