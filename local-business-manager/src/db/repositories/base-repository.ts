import type { Table } from 'dexie'

// Generic repository base class for typed Dexie table access.
// All repositories extend this to provide consistent CRUD operations.
export class BaseRepository<T, K> {
  public readonly table: Table<T, K>

  constructor(table: Table<T, K>) {
    this.table = table
  }

  async getAll(): Promise<T[]> {
    return this.table.toArray()
  }

  async getById(id: K): Promise<T | undefined> {
    return this.table.get(id)
  }

  async add(record: T): Promise<K> {
    return this.table.add(record)
  }

  async addMany(records: T[]): Promise<K[]> {
    return this.table.bulkAdd(records) as unknown as K[]
  }

  async update(id: K, changes: Partial<T>): Promise<void> {
    await this.table.update(id, changes as never)
  }

  async delete(id: K): Promise<void> {
    await this.table.delete(id)
  }

  async count(): Promise<number> {
    return this.table.count()
  }

  async where(index: string, value: unknown): Promise<T[]> {
    return this.table.where(index as never).equals(value as never).toArray()
  }
}