import { expect, test, type Page } from '@playwright/test'
import type { Order, Purchase } from '../src/checkout/model'

type Fixture = typeof import('./simulation-control')
declare global { interface Window { checkoutFixture: Fixture } }

async function loadFixture(page: Page) {
  await page.evaluate(async path => { window.checkoutFixture = await import(path) }, '/tests/simulation-control.ts')
}
async function prepare(page: Page, options: { timeout?: boolean; decline?: boolean } = {}) {
  await page.addInitScript(({ timeout, decline }) => {
    sessionStorage.setItem('acervo.manual', 'true')
    sessionStorage.setItem('acervo.timeout', String(!!timeout))
    sessionStorage.setItem('acervo.outcome', decline ? 'declined' : 'confirmed')
  }, options)
  await page.goto('/checkout')
  await expect(page.getByRole('button', { name: 'Confirmar pagamento' })).toBeEnabled()
  await expect(page.getByText('0,510 ETH', { exact: true })).toBeVisible()
  await loadFixture(page)
}
const state = (page: Page) => page.evaluate(() => window.checkoutFixture.inspect())
const release = (page: Page, id: string) => page.evaluate(id => window.checkoutFixture.release(id), id)

async function cart(page: Page, expected: string[]) {
  const panel = page.getByRole('complementary', { name: 'Carrinho atual' })
  const detail = panel.locator('details')
  if (await detail.getAttribute('open') === null) await panel.locator('summary').click()
  if (expected.length) await expect(panel.getByRole('listitem')).toHaveText(expected)
  else await expect(panel.getByText('Carrinho vazio.')).toBeVisible()
}

type Recorded = { key: string; auth: string; body: Purchase }
async function replay(page: Page, captured: Recorded) {
  return page.evaluate(async ({ key, auth, body }) => {
    const response = await fetch('/api/orders', { method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Idempotency-Key': key, Authorization: auth },
      body: JSON.stringify(body),
    })
    return { status: response.status, order: await response.json() as Order }
  }, captured)
}
async function lookup(page: Page, id: string, auth: string) {
  return page.evaluate(async ({ id, auth }) => {
    const response = await fetch('/api/orders/' + id, { headers: { Authorization: auth } })
    return { status: response.status, order: await response.json() as Order }
  }, { id, auth })
}

test('C01 · Dois cliques, um pedido e um recibo histórico', async ({ page }) => {
  await prepare(page)
  const firstRequest = page.waitForRequest(req => req.method() === 'POST' && req.url().endsWith('/api/orders'))
  const created = page.waitForResponse(res => res.url().endsWith('/api/orders') && res.status() === 201)
  await page.getByRole('button', { name: 'Confirmar pagamento' }).evaluate(button => {
    const confirm = button as HTMLButtonElement
    confirm.click()
    confirm.click()
  })
  const req = await firstRequest
  const captured = { key: (await req.headerValue('idempotency-key'))!, auth: (await req.headerValue('authorization'))!, body: req.postDataJSON() as Purchase }
  expect(captured.key).toBeTruthy()
  const first = await (await created).json() as Order
  expect(first.status).toBe('pending')
  const duplicate = await replay(page, captured)
  expect(duplicate.status).toBe(200)
  expect(duplicate.order.id).toBe(first.id)
  await expect(page.getByRole('heading', { name: 'Pagamento pendente' })).toBeVisible()
  expect((await state(page)).orders).toHaveLength(1)
  await page.evaluate(() => window.checkoutFixture.addEditions())
  await release(page, first.id)
  await expect(page.getByRole('heading', { name: 'Recibo da compra' })).toBeVisible()
  await expect(page.getByRole('term').filter({ hasText: '2 × Aurora' })).toBeVisible()
  await expect(page.getByText('0,250 ETH por unidade')).toBeVisible()
  await expect(page.getByText('0,010 ETH')).toBeVisible()
  await expect(page.getByText('0,510 ETH', { exact: true })).toBeVisible()
  const tx = await page.getByTestId('transaction-id').innerText()
  expect(tx).toMatch(/^TX-.+/)
  await cart(page, ['1 × Aurora', '1 × Bruma'])
  await test.info().attach('Recibo de Lia', { body: await page.screenshot({ fullPage: true }), contentType: 'image/png' })
  const original = (await lookup(page, first.id, captured.auth)).order
  await page.evaluate(() => window.checkoutFixture.changeCatalog())
  await page.reload()
  await expect(page.getByTestId('transaction-id')).toHaveText(tx)
  const { networkFee, total, lines } = captured.body
  const equivalent = await replay(page, { ...captured, body: {
    total: total + '0', networkFee, lines: lines.map(line => ({ quantity: line.quantity, unitPrice: '0.250000000000000000', itemId: line.itemId })),
  } })
  expect(equivalent.status).toBe(200)
  expect(equivalent.order).toEqual(original)
  const exact = await replay(page, captured)
  expect(exact.status).toBe(200)
  expect(exact.order).toEqual(original)
  const conflict = await replay(page, { ...captured, body: { ...captured.body,
    lines: [{ ...lines[0], quantity: 3 }], total: '0.760',
  } })
  expect(conflict.status).toBe(409)
  expect((await lookup(page, first.id, captured.auth)).order).toEqual(original)
  await cart(page, ['1 × Aurora revisada', '1 × Bruma'])
  await loadFixture(page)
  expect((await state(page)).orders).toHaveLength(1)
  expect((await state(page)).cart).toEqual({ aurora: 1, bruma: 1 })
  // A second session has an independent key space and cannot read Lia's order.
  await page.getByLabel('Conta ativa').selectOption('rui')
  await expect(page.getByRole('heading', { name: 'Revisão do pagamento' })).toBeVisible()
  expect((await lookup(page, first.id, 'Bearer demo-session-rui')).status).toBe(404)
  const other = await replay(page, { ...captured, auth: 'Bearer demo-session-rui' })
  expect(other.status).toBe(201)
  expect(other.order.id).not.toBe(first.id)
})

test('C02 · Refresh recupera o ID gravado antes do timeout', async ({ page }) => {
  await prepare(page, { timeout: true })
  await page.getByRole('button', { name: 'Confirmar pagamento' }).click()
  await expect.poll(async () => (await state(page)).orders.length).toBe(1)
  const before = await state(page)
  const id = before.orders[0].id
  expect(before.orders[0].status).toBe('pending')
  expect(before.attempt?.orderId).toBeUndefined()
  await expect(page.getByRole('alert')).toContainText('Resultado em aberto')
  expect((await state(page)).attempt?.orderId).toBeUndefined()
  await expect(page).toHaveURL(/\/checkout$/)
  await cart(page, ['2 × Aurora'])
  await test.info().attach('Resultado em aberto', { body: await page.screenshot({ fullPage: true }), contentType: 'image/png' })
  const recovered = page.waitForResponse(r => r.url().endsWith('/api/orders') && r.request().method() === 'POST' && r.status() === 200)
  await page.reload()
  expect((await (await recovered).json()).id).toBe(id)
  await expect(page.getByRole('heading', { name: 'Pagamento pendente' })).toBeVisible()
  await expect(page.getByTestId('order-id')).toHaveText(id)
  await loadFixture(page)
  expect((await state(page)).attempt?.key).toBe(before.attempt?.key)
  await release(page, id)
  await expect(page.getByRole('heading', { name: 'Recibo da compra' })).toBeVisible()
  await expect(page.getByTestId('order-id')).toHaveText(id)
  await expect(page.getByText('0,510 ETH', { exact: true })).toBeVisible()
  await cart(page, [])
  expect((await state(page)).orders).toHaveLength(1)
})

test('C03 · Recusa preserva o carrinho após recarregar', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await prepare(page, { decline: true })
  await page.getByRole('button', { name: 'Confirmar pagamento' }).click()
  await expect(page.getByRole('heading', { name: 'Pagamento pendente' })).toBeVisible()
  const id = await page.getByTestId('order-id').innerText()
  await release(page, id)
  for (const refresh of [false, true]) {
    if (refresh) await page.reload()
    await expect(page.getByRole('heading', { name: 'Pagamento recusado' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Recibo da compra' })).toHaveCount(0)
    await expect(page.getByTestId('transaction-id')).toHaveCount(0)
    await expect(page.getByTestId('order-id')).toHaveText(id)
    await cart(page, ['2 × Aurora'])
  }
  await loadFixture(page)
  const before = await state(page)
  expect(before.orders).toHaveLength(1)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  await test.info().attach('Recusa no celular', { body: await page.screenshot({ fullPage: true }), contentType: 'image/png' })
  const attempt = before.attempt!
  const retried = await replay(page, { ...attempt, auth: 'Bearer demo-session-lia' })
  expect(retried.status).toBe(200)
  expect(retried.order).toMatchObject({ id, status: 'declined' })
  expect(retried.order.receipt).toBeUndefined()
  await page.getByRole('button', { name: 'Nova compra' }).click()
  await page.getByRole('button', { name: 'Confirmar pagamento' }).click()
  await expect(page.getByRole('heading', { name: 'Pagamento pendente' })).toBeVisible()
  const after = await state(page)
  expect(after.attempt?.key).not.toBe(attempt.key)
  expect(after.orders).toHaveLength(2)
  expect(after.cart).toEqual({ aurora: 2 })
})
