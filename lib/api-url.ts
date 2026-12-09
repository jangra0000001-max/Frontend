export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001'
).replace(/\/$/, '')

export function apiUrl(path: string): string {
  const clean = path.startsWith('/') ? path : `/${path}`
  return `${API_BASE_URL}${clean}`
}
