/**
 * Resolves the upstream standalone backend base URL strictly on the server.
 * Never exposed to client-side browser bundles when BACKEND_API_URL is used.
 */
export function getServerBackendBaseUrl(): string {
  return (
    process.env.BACKEND_API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://127.0.0.1:5001"
  ).replace(/\/$/, "")
}

/**
 * Server-to-server URL builder for Server Components and Route Handlers.
 */
export function serverApiUrl(path: string): string {
  const clean = path.startsWith("/") ? path : `/${path}`
  return `${getServerBackendBaseUrl()}${clean}`
}

/**
 * Universal API URL builder:
 * - In the browser: ALWAYS returns a same-origin relative path (`/api/...`) so
 *   the external backend host/URL is never exposed in DevTools Network tab.
 * - On the server: resolves directly to `getServerBackendBaseUrl()` for SSR.
 */
export function apiUrl(path: string): string {
  const clean = path.startsWith("/") ? path : `/${path}`
  if (typeof window !== "undefined") {
    return clean
  }
  return `${getServerBackendBaseUrl()}${clean}`
}
