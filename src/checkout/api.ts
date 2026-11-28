import axios from 'axios'
import type { Attempt, Order, Owner, Quote } from './model'
import { accounts } from './session'

const api = axios.create({ baseURL: '/api', timeout: 3000, transitional: { clarifyTimeoutError: true } })
const headers = (owner: Owner) => ({ Authorization: 'Bearer ' + accounts[owner].token })

export async function postOrder(attempt: Attempt) {
  const response = await api.post<Order>('/orders', attempt.body, {
    headers: { ...headers(attempt.owner), 'Idempotency-Key': attempt.key },
  })
  return response.data
}

export async function getOrder(owner: Owner, id: string, signal?: AbortSignal) {
  return (await api.get<Order>('/orders/' + encodeURIComponent(id), { headers: headers(owner), signal })).data
}

export async function getCart(owner: Owner, signal?: AbortSignal) {
  return (await api.get<Quote>('/cart', { headers: headers(owner), signal })).data
}
