import { openDB, type DBSchema } from 'idb'
import type { Order, Outcome, Owner } from '../model'

export interface Product { id: string; name: string; price: string }
export interface StoredOrder extends Order {
  owner: Owner
  key: string
  fingerprint: string
  outcome: Outcome
  resolveAt: number | null
}
export interface SimulationDB extends DBSchema {
  catalog: { key: string; value: Product }
  carts: { key: Owner; value: Record<string, number> }
  orders: { key: string; value: StoredOrder; indexes: { attempt: [Owner, string] } }
}

export const simulation = openDB<SimulationDB>('acervo-simulation', 1, {
  upgrade(db) {
    const catalog = db.createObjectStore('catalog', { keyPath: 'id' })
    void catalog.add({ id: 'aurora', name: 'Aurora', price: '0.250' })
    void catalog.add({ id: 'bruma', name: 'Bruma', price: '0.125' })
    const carts = db.createObjectStore('carts')
    void carts.add({ aurora: 2 }, 'lia')
    void carts.add({ aurora: 2 }, 'rui')
    const orders = db.createObjectStore('orders', { keyPath: 'id' })
    orders.createIndex('attempt', ['owner', 'key'], { unique: true })
  },
})
