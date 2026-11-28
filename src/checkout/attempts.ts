import { openDB, type DBSchema } from 'idb'
import type { Attempt, Owner, Purchase } from './model'
import { purchaseBody } from './model'

interface ClientDB extends DBSchema {
  attempts: { key: Owner; value: Attempt }
}
const db = openDB<ClientDB>('acervo-checkout', 1, {
  upgrade(db) { db.createObjectStore('attempts', { keyPath: 'owner' }) },
})

export async function activeAttempt(owner: Owner) {
  return (await db).get('attempts', owner)
}

export async function obtainAttempt(owner: Owner, reviewed?: Purchase) {
  const tx = (await db).transaction('attempts', 'readwrite')
  let attempt = await tx.store.get(owner)
  if (!attempt) {
    if (!reviewed) throw new Error('A tentativa não está mais ativa.')
    attempt = { owner, key: crypto.randomUUID(), body: purchaseBody(reviewed) }
    await tx.store.add(attempt)
  }
  await tx.done
  return attempt
}

export async function saveId(attempt: Attempt, orderId: string) {
  const tx = (await db).transaction('attempts', 'readwrite')
  const current = await tx.store.get(attempt.owner)
  if (current?.key === attempt.key) await tx.store.put({ ...current, orderId })
  await tx.done
  return current?.key === attempt.key
}

// A late callback or an old receipt must never erase a newer attempt.
export async function finishAttempt(owner: Owner, terminalOrderId: string) {
  const tx = (await db).transaction('attempts', 'readwrite')
  const current = await tx.store.get(owner)
  if (current?.orderId === terminalOrderId) await tx.store.delete(owner)
  await tx.done
}
