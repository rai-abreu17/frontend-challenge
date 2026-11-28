import { http, HttpResponse, delay } from 'msw'
import { setupWorker } from 'msw/browser'
import { authenticatedOwner } from '../session'
import { createOrReplay, publicOrder, readCart, readOrder } from './orders'
import type { Purchase } from '../model'

const unauthorized = () => HttpResponse.json({ message: 'Sessão inválida.' }, { status: 401 })

export const worker = setupWorker(
  http.get('/api/cart', async ({ request }) => {
    const owner = authenticatedOwner(request)
    return owner ? HttpResponse.json(await readCart(owner)) : unauthorized()
  }),
  http.post('/api/orders', async ({ request }) => {
    const owner = authenticatedOwner(request)
    if (!owner) return unauthorized()
    const key = request.headers.get('Idempotency-Key')?.trim()
    if (!key) return HttpResponse.json({ message: 'Chave obrigatória.' }, { status: 400 })
    try {
      const body = await request.json() as Purchase
      const result = await createOrReplay(owner, key, body)
      if (result.status === 409) return HttpResponse.json({ message: 'Conteúdo diferente para esta tentativa.' }, { status: 409 })
      if (result.drop) await delay(6000) // Axios times out first. The commit is already durable.
      return HttpResponse.json(publicOrder(result.order), { status: result.status })
    } catch (error) {
      const status = error instanceof DOMException ? 503 : 422
      return HttpResponse.json({ message: 'Não foi possível registrar esta compra.' }, { status })
    }
  }),
  http.get('/api/orders/:id', async ({ request, params }) => {
    const owner = authenticatedOwner(request)
    if (!owner) return unauthorized()
    const order = await readOrder(owner, String(params.id))
    return order ? HttpResponse.json(order) : HttpResponse.json({ message: 'Pedido não encontrado.' }, { status: 404 })
  }),
)
