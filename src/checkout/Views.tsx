import type { ReactNode } from 'react'
import { ArrowUpRight, ChevronDown, Diamond, Layers3, ShoppingBag, SlidersHorizontal } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { accounts, changeAccount, demoSettings } from './session'
import { displayEth, eth, subtotal, type Owner, type Quote } from './model'
import { getCart } from './api'
import { Card } from './ui'
import { Artwork } from './Artwork'

export const cartKey = (owner: Owner) => ['cart', owner] as const
export function useCart(owner: Owner) {
  return useQuery({ queryKey: cartKey(owner), queryFn: ({ signal }) => getCart(owner, signal) })
}

export function Header({ owner }: { owner: Owner }) {
  return <header><div className="shell nav">
    <a className="brand" href="/checkout" aria-label="Acervo, abrir checkout"><Layers3 size={29} strokeWidth={1.8} />Acervo</a>
    <div className="account"><span className="avatar" aria-hidden="true">{accounts[owner].name[0]}</span>
      <select aria-label="Conta ativa" value={owner} onChange={e => changeAccount(e.target.value as Owner)}>
        {Object.entries(accounts).map(([id, account]) => <option key={id} value={id}>{account.name}</option>)}
      </select><ChevronDown size={14} aria-hidden="true" />
    </div>
  </div></header>
}

export function PageTitle({ title, description }: { title: string; description: string }) {
  return <div className="intro"><h1>{title}</h1><p>{description}</p></div>
}

export function ArtCard({ quote }: { quote: Quote }) {
  return <Card className="art-card"><h2>Obras da compra</h2>
    {quote.lines.map(line => <figure key={line.itemId}>
      <Artwork itemId={line.itemId} name={line.name} />
      <figcaption><div><span className="eyebrow">Arte generativa</span><h3>{line.name}</h3></div>
        <div className="line-price"><strong>{displayEth(line.unitPrice)}</strong><span>por unidade</span></div>
      </figcaption>
    </figure>)}
    {!quote.lines.length && <p>O carrinho está vazio.</p>}
  </Card>
}

export function Summary({ quote, title, children }: { quote: Quote; title: string; children?: ReactNode }) {
  return <Card className="summary"><div className="section-title"><h2>{title}</h2><span className="currency"><Diamond size={13} aria-hidden="true" /> Ethereum</span></div>
    <dl className="amounts">
      {quote.lines.map(line => <div key={line.itemId}><dt>{line.quantity} × {line.name}<small>{displayEth(line.unitPrice)} por unidade</small></dt><dd>{displayEth(eth(subtotal([line])))}</dd></div>)}
      <div><dt>Taxa de rede</dt><dd>{displayEth(quote.networkFee)}</dd></div>
      <div className="total"><dt>Total</dt><dd>{displayEth(quote.total)}</dd></div>
    </dl>{children}
  </Card>
}

export function CartPanel({ owner }: { owner: Owner }) {
  const cart = useCart(owner)
  const count = cart.data?.lines.reduce((sum, line) => sum + line.quantity, 0)
  return <aside className="cart-panel" aria-label="Carrinho atual">
    <details><summary><ShoppingBag size={18} aria-hidden="true" /><strong>Carrinho atual</strong>
      <span className="cart-count">{count === undefined ? '…' : count + (count === 1 ? ' unidade' : ' unidades')}</span><ChevronDown size={16} className="chevron" aria-hidden="true" /></summary>
      <div className="cart-lines">{cart.isError ? <p>Falha ao consultar o carrinho. <button onClick={() => cart.refetch()}>Tentar novamente</button></p> : !cart.data ? <p>Consultando…</p> : cart.data.lines.length ? <ul>{cart.data.lines.map(line => <li key={line.itemId}>{line.quantity} × {line.name}</li>)}</ul> : <p>Carrinho vazio.</p>}</div>
    </details>
  </aside>
}

export function DemoControls() {
  const [settings, setSettings] = useState(demoSettings)
  return <details className="demo"><summary><SlidersHorizontal size={16} aria-hidden="true" /> Simulação local <ChevronDown size={14} className="chevron" aria-hidden="true" /></summary>
    <div className="options"><label>Desfecho do próximo pedido<select value={settings.outcome} onChange={e => {
      sessionStorage.setItem('acervo.outcome', e.target.value)
      setSettings(demoSettings())
    }}><option value="confirmed">Confirmar</option><option value="declined">Recusar</option></select></label>
    <label className="check"><input type="checkbox" checked={settings.loseResponse} onChange={e => {
      sessionStorage.setItem('acervo.timeout', String(e.target.checked))
      setSettings(demoSettings())
    }} />Simular perda da primeira resposta</label></div>
  </details>
}

export function Layout({ owner, children }: { owner: Owner; children: ReactNode }) {
  return <><a className="skip" href="#content">Pular para o conteúdo</a><Header owner={owner} />
    <main id="content" className="shell" tabIndex={-1}>
      <div className="context"><ArrowUpRight size={15} aria-hidden="true" /> Checkout</div>
      {children}
    </main></>
}
