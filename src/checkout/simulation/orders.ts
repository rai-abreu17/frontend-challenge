import { canonical, eth, networkFee, subtotal, wei } from '../model'
import type { Order, Owner, Purchase, Quote } from '../model'
import { demoSettings } from '../session'
import { simulation, type StoredOrder } from './database'

export async function readCart(owner: Owner): Promise<Quote> {
  const tx = (await simulation).transaction(['catalog', 'carts'])
  const quantities = await tx.objectStore('carts').get(owner)
  const products = await tx.objectStore('catalog').getAll()
  const lines = products.filter(product => quantities?.[product.id]).map(product => ({
    itemId: product.id, name: product.name, unitPrice: product.price, quantity: quantities![product.id],
  }))
  const fee = lines.length ? networkFee : '0'
  return { lines, networkFee: fee, total: eth(subtotal(lines) + wei(fee)) }
}

export function publicOrder({ id, status, purchase, receipt }: StoredOrder): Order {
  return { id, status, purchase, ...(receipt ? { receipt } : {}) }
}

export async function createOrReplay(owner: Owner, key: string, body: Purchase) {
  const content = canonical(body)
  const fingerprint = JSON.stringify(content)
  const tx = (await simulation).transaction(['orders', 'catalog'], 'readwrite')
  const orders = tx.objectStore('orders')
  const existing = await orders.index('attempt').get([owner, key])
  if (existing) {
    await tx.done
    return { status: existing.fingerprint === fingerprint ? 200 : 409, order: existing, drop: false }
  }
  const catalog = tx.objectStore('catalog')
  const lines = await Promise.all(content.lines.map(async line => {
    const product = await catalog.get(line.itemId)
    if (!product) throw new Error('Item desconhecido.')
    return { ...line, name: product.name }
  }))
  const settings = demoSettings()
  const order: StoredOrder = {
    id: crypto.randomUUID(), key, owner, status: 'pending', fingerprint,
    purchase: { ...content, lines }, outcome: settings.outcome,
    resolveAt: settings.manual ? null : Date.now() + 3500,
  }
  await orders.add(order)
  await tx.done
  return { status: 201, order, drop: settings.loseResponse }
}

// Reads materialize a due outcome. Tests can release the same transition explicitly.
export async function readOrder(owner: Owner, id: string, release = false) {
  const tx = (await simulation).transaction(['orders', 'carts'], 'readwrite')
  const orders = tx.objectStore('orders')
  const order = await orders.get(id)
  if (!order || order.owner !== owner) return undefined
  const due = order.resolveAt !== null && order.resolveAt <= Date.now()
  if (order.status === 'pending' && (release || due)) {
    order.status = order.outcome
    if (order.status === 'confirmed') {
      const carts = tx.objectStore('carts')
      const cart = await carts.get(owner) ?? {}
      for (const { itemId, quantity } of order.purchase.lines) {
        const remainder = (cart[itemId] ?? 0) - quantity
        if (remainder > 0) cart[itemId] = remainder
        else delete cart[itemId]
      }
      order.receipt = { ...order.purchase, transactionId: 'TX-' + crypto.randomUUID() }
      await carts.put(cart, owner)
    }
    await orders.put(order)
  }
  await tx.done
  return publicOrder(order)
}
