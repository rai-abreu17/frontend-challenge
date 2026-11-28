import { useEffect } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useParams } from '@tanstack/react-router'
import { Check, Clock3, X } from 'lucide-react'
import axios from 'axios'
import { currentOwner } from './session'
import { getOrder } from './api'
import { finishAttempt } from './attempts'
import { ArtCard, cartKey, CartPanel, Layout, PageTitle, Summary } from './Views'
import { Button } from './ui'

export function Result() {
  const owner = currentOwner()
  const { orderId } = useParams({ from: '/checkout/$orderId' })
  const client = useQueryClient()
  const navigate = useNavigate()
  const order = useQuery({
    queryKey: ['order', owner, orderId], queryFn: ({ signal }) => getOrder(owner, orderId, signal),
    refetchOnMount: 'always', refetchOnReconnect: 'always',
    refetchInterval: query => query.state.data?.status === 'pending' ? 500 : false,
  })
  const status = order.data?.status
  useEffect(() => {
    if (status === 'confirmed') void client.invalidateQueries({ queryKey: cartKey(owner) })
  }, [owner, client, status, orderId])
  const start = useMutation({
    mutationFn: async () => {
      if (!status || status === 'pending') return
      await finishAttempt(owner, orderId)
      client.removeQueries({ queryKey: ['active', owner] })
      await navigate({ to: '/checkout', replace: true })
    },
  })
  if (!order.data) {
    const missing = axios.isAxiosError(order.error) && order.error.response?.status === 404
    return <Layout owner={owner}><h1>{missing ? 'Pedido não encontrado' : order.isError ? 'Consulta indisponível' : 'Consultando pedido…'}</h1>
      {order.isError && <p role="alert">{missing ? 'Este pedido está indisponível para a conta ativa.' : 'A conexão pode ser restabelecida.'} <a href="/checkout">Voltar ao checkout</a></p>}</Layout>
  }
  const { purchase, receipt } = order.data
  const confirmed = status === 'confirmed'
  const pending = status === 'pending'
  const title = pending ? 'Pagamento pendente' : confirmed ? 'Pagamento confirmado' : 'Pagamento recusado'
  const description = pending ? 'Você pode voltar a esta página para acompanhar o mesmo pedido.' : confirmed ? 'Seu recibo está disponível abaixo.' : 'As obras e quantidades foram preservadas no seu carrinho.'
  const Icon = pending ? Clock3 : confirmed ? Check : X
  return <Layout owner={owner}><div role="status"><PageTitle title={title} description={description} /></div>
    <div className="columns"><ArtCard quote={receipt ?? purchase} /><div className="side">
      <Summary quote={receipt ?? purchase} title={receipt ? 'Recibo da compra' : 'Resumo do pedido'}>
        <div className={'result-state ' + status}><Icon size={18} aria-hidden="true" />{title}</div>
        <dl className="references"><dt>Pedido</dt><dd data-testid="order-id">{orderId}</dd>
          {receipt && <><dt>Identificação da transação</dt><dd data-testid="transaction-id">{receipt.transactionId}</dd></>}
        </dl>
        {order.isError && <p role="alert">A consulta falhou. <button onClick={() => order.refetch()}>Consultar novamente</button></p>}
        {!pending && <Button disabled={start.isPending} onClick={() => start.mutate()}>Nova compra</Button>}
        {start.isError && <p role="alert">Não foi possível iniciar outra compra.</p>}
      </Summary><CartPanel owner={owner} />
    </div></div></Layout>
}
