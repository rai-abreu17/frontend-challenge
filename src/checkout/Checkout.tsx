import { useCallback, useEffect, useRef } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { ArrowRight } from 'lucide-react'
import axios from 'axios'
import { activeAttempt, obtainAttempt, saveId } from './attempts'
import { postOrder } from './api'
import { currentOwner } from './session'
import type { Purchase } from './model'
import { ArtCard, CartPanel, DemoControls, Layout, PageTitle, Summary, useCart } from './Views'
import { Button } from './ui'

export function Checkout() {
  const owner = currentOwner()
  const navigate = useNavigate()
  const cart = useCart(owner)
  const saved = useQuery({ queryKey: ['active', owner], queryFn: async () => await activeAttempt(owner) ?? null,
    staleTime: Infinity, gcTime: 0, refetchOnMount: 'always' })
  const open = useCallback((id: string) => navigate({ to: '/checkout/$orderId', params: { orderId: id }, replace: true }), [navigate])
  const { mutate, isPending, error, isError } = useMutation({
    mutationFn: async (reviewed?: Purchase) => {
      const attempt = await obtainAttempt(owner, reviewed)
      if (attempt.orderId) return attempt.orderId
      const order = await postOrder(attempt)
      return await saveId(attempt, order.id) ? order.id : undefined
    },
    onSuccess: id => { if (id && owner === currentOwner()) void open(id) },
    retry: false,
  })
  const autoResumed = useRef(false)
  useEffect(() => {
    if (!saved.isFetchedAfterMount || !saved.data || autoResumed.current) return
    autoResumed.current = true
    mutate(undefined)
  }, [mutate, saved.data, saved.isFetchedAfterMount])
  useEffect(() => {
    const reconnect = async () => { if (await activeAttempt(owner)) mutate(undefined) }
    window.addEventListener('online', reconnect)
    return () => window.removeEventListener('online', reconnect)
  }, [owner, mutate])
  const conflict = axios.isAxiosError(error) && error.response?.status === 409
  const uncertain = axios.isAxiosError(error) && !error.response
  const quote = cart.data
  return <Layout owner={owner}>
    <PageTitle title="Revisão do pagamento" description="Confira as obras e os valores antes de confirmar sua compra." />
    {saved.isError || cart.isError ? <div role="alert">Não foi possível carregar a revisão. <button onClick={() => { void saved.refetch(); void cart.refetch() }}>Tentar novamente</button></div>
    : !quote || !saved.isFetchedAfterMount ? <p role="status">Carregando a compra…</p>
    : <div className="columns"><ArtCard quote={quote} /><div className="side">
      <Summary quote={quote} title="Resumo do pedido">
        {isError && <p className="notice" role="alert">{conflict ? 'Conflito de conteúdo. A tentativa original foi preservada.' : uncertain ? 'Resultado em aberto. Retome o pagamento para consultar o mesmo pedido.' : 'Não foi possível concluir o envio. Tente novamente.'}</p>}
        <Button disabled={isPending || (!isError && !quote.lines.length)} onClick={() => mutate(quote)}>
          {isPending ? 'Consultando pedido…' : isError ? 'Retomar pagamento' : 'Confirmar pagamento'}<ArrowRight size={17} aria-hidden="true" />
        </Button>
      </Summary><CartPanel owner={owner} /><DemoControls />
    </div></div>}
  </Layout>
}
