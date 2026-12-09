import { apiUrl } from './api-url'

export async function adminFetch(
  input: RequestInfo | URL,
  init: RequestInit = {}
): Promise<Response> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('satta_auth_token') : null
  const headers = new Headers(init.headers || {})

  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  const target =
    typeof input === 'string' && input.startsWith('/') ? apiUrl(input) : input

  const response = await fetch(target, {
    ...init,
    headers,
  })

  if (response.status === 401 && typeof window !== 'undefined') {
    localStorage.removeItem('satta_auth_token')
    localStorage.removeItem('satta_user')
    window.location.href = '/login'
  }

  return response
}
