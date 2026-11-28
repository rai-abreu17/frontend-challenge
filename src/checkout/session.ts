import type { Owner, Outcome } from './model'

export const accounts = {
  lia: { name: 'Lia', token: 'demo-session-lia' },
  rui: { name: 'Rui', token: 'demo-session-rui' },
} as const

export function currentOwner(): Owner {
  return sessionStorage.getItem('acervo.account') === 'rui' ? 'rui' : 'lia'
}

export function changeAccount(owner: Owner) {
  sessionStorage.setItem('acervo.account', owner)
  window.location.replace('/checkout')
}

export function authenticatedOwner(request: Request): Owner | undefined {
  const bearer = request.headers.get('authorization')
  return (Object.keys(accounts) as Owner[]).find(owner => bearer === 'Bearer ' + accounts[owner].token)
}

export function demoSettings() {
  const outcome: Outcome = sessionStorage.getItem('acervo.outcome') === 'declined' ? 'declined' : 'confirmed'
  return {
    outcome, manual: sessionStorage.getItem('acervo.manual') === 'true',
    loseResponse: sessionStorage.getItem('acervo.timeout') === 'true',
  }
}
