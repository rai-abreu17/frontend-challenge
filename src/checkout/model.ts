export type Owner = 'lia' | 'rui'
export type Status = 'pending' | 'confirmed' | 'declined'
export type Outcome = Exclude<Status, 'pending'>

export interface Line {
  itemId: string
  quantity: number
  unitPrice: string
}
export interface Purchase {
  lines: Line[]
  networkFee: string
  total: string
}
export interface NamedLine extends Line { name: string }
export interface Quote extends Purchase { lines: NamedLine[] }
export interface Receipt extends Quote { transactionId: string }
export interface Order {
  id: string
  status: Status
  purchase: Quote
  receipt?: Receipt
}
export interface Attempt {
  owner: Owner
  key: string
  body: Purchase
  orderId?: string
}

export const networkFee = '0.010'
const scale = 10n ** 18n

export function wei(eth: string) {
  if (typeof eth !== 'string' || !/^\d+(\.\d{1,18})?$/.test(eth)) {
    throw new Error('Valor em ETH inválido.')
  }
  const [whole, fraction = ''] = eth.split('.')
  return BigInt(whole) * scale + BigInt(fraction.padEnd(18, '0'))
}

export function eth(value: bigint) {
  const fraction = (value % scale).toString().padStart(18, '0').replace(/0+$/, '')
  return (value / scale).toString() + (fraction ? '.' + fraction : '')
}

export function displayEth(value: string) {
  const [whole, fraction = ''] = eth(wei(value)).split('.')
  return whole + ',' + fraction.padEnd(3, '0') + ' ETH'
}

export function subtotal(lines: Line[]) {
  return lines.reduce((sum, line) => sum + wei(line.unitPrice) * BigInt(line.quantity), 0n)
}

// Project the reviewed fields explicitly. The catalog name is captured by the server.
export function purchaseBody({ lines, networkFee, total }: Purchase): Purchase {
  return { lines: lines.map(({ itemId, quantity, unitPrice }) => ({ itemId, quantity, unitPrice })), networkFee, total }
}

export function canonical(input: Purchase): Purchase {
  if (!Array.isArray(input?.lines) || !input.lines.length) throw new Error('Compra sem itens.')
  const seen = new Set<string>()
  const lines = input.lines.map(({ itemId, quantity, unitPrice }) => {
    if (typeof itemId !== 'string' || !itemId || seen.has(itemId) || !Number.isSafeInteger(quantity) || quantity <= 0) {
      throw new Error('Linha de compra inválida.')
    }
    seen.add(itemId)
    return { itemId, quantity, unitPrice: eth(wei(unitPrice)) }
  }).sort((a, b) => a.itemId < b.itemId ? -1 : a.itemId > b.itemId ? 1 : 0)
  const networkFee = eth(wei(input.networkFee))
  const total = eth(wei(input.total))
  if (subtotal(lines) + wei(networkFee) !== wei(total)) throw new Error('Total divergente.')
  return { lines, networkFee, total }
}
