// Imported by the test page from Vite. This module is outside the application bundle.
import { activeAttempt } from '../src/checkout/attempts'
import { simulation } from '../src/checkout/simulation/database'
import { readOrder } from '../src/checkout/simulation/orders'

export async function inspect() {
  const db = await simulation
  const orders = (await db.getAll('orders')).filter(order => order.owner === 'lia')
  return { orders, attempt: await activeAttempt('lia'), cart: await db.get('carts', 'lia') }
}

export async function addEditions() {
  const tx = (await simulation).transaction('carts', 'readwrite')
  const cart = await tx.store.get('lia') ?? {}
  await tx.store.put({ ...cart, aurora: (cart.aurora ?? 0) + 1, bruma: (cart.bruma ?? 0) + 1 }, 'lia')
  await tx.done
}

export async function changeCatalog() {
  await (await simulation).put('catalog', { id: 'aurora', name: 'Aurora revisada', price: '0.900' })
}

export async function release(id: string) {
  return readOrder('lia', id, true)
}
