import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createRootRoute, createRoute, createRouter, Outlet, redirect, RouterProvider } from '@tanstack/react-router'
import { Checkout } from './checkout/Checkout'
import { Result } from './checkout/Result'
import './styles.css'

const root = createRootRoute({ component: Outlet })
const home = createRoute({ getParentRoute: () => root, path: '/', beforeLoad: () => { throw redirect({ to: '/checkout' }) } })
const checkout = createRoute({ getParentRoute: () => root, path: 'checkout', component: Checkout })
const result = createRoute({ getParentRoute: () => root, path: 'checkout/$orderId', component: Result })
const router = createRouter({ routeTree: root.addChildren([home, checkout, result]) })
declare module '@tanstack/react-router' { interface Register { router: typeof router } }

const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
const app = createRoot(document.getElementById('root')!)
async function start() {
  const { worker } = await import('./checkout/simulation/worker')
  await worker.start({ onUnhandledRequest: 'bypass', quiet: true })
  app.render(<QueryClientProvider client={client}><RouterProvider router={router} /></QueryClientProvider>)
}

start().catch(() => app.render(<main><h1>Simulação indisponível</h1><p role="alert">Abra a aplicação em localhost e permita o armazenamento local no navegador.</p></main>))
