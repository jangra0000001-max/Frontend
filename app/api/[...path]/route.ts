import { NextRequest, NextResponse } from 'next/server'
import { getServerBackendBaseUrl } from '@/lib/api-url'

export const dynamic = 'force-dynamic'

const HOP_BY_HOP_HEADERS = new Set([
  'connection',
  'keep-alive',
  'proxy-authenticate',
  'proxy-authorization',
  'te',
  'trailer',
  'transfer-encoding',
  'upgrade',
  'host',
  'content-length',
])

async function proxyToBackend(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
): Promise<NextResponse> {
  const { path } = await context.params
  const segments = Array.isArray(path) ? path : []

  // Guard against path traversal
  if (segments.length === 0 || segments.some((s) => s === '..' || s.includes('\\'))) {
    return NextResponse.json({ success: false, error: 'Invalid API route' }, { status: 400 })
  }

  // Strictly restrict browser-accessible proxy routes:
  // Public data is 100% Server-Side Rendered (SSR) and never exposed as public client JSON APIs.
  // Only `/api/auth/login` (POST) and authenticated Admin API routes are allowed through the proxy.
  const routeKey = segments.join('/')
  const isLoginRoute = routeKey === 'auth/login' && req.method === 'POST'
  const isAdminRoute =
    segments[0] === 'admin' ||
    segments[0] === 'blogs' ||
    segments[0] === 'faqs' ||
    segments[0] === 'pages'
  const hasBearerAuth = (req.headers.get('authorization') || '').startsWith('Bearer ')

  if (!isLoginRoute && !(isAdminRoute && hasBearerAuth)) {
    return NextResponse.json(
      { success: false, error: 'Forbidden: Direct client API access is disabled' },
      { status: 403 }
    )
  }

  const targetBase = getServerBackendBaseUrl()
  const search = req.nextUrl.search || ''
  const targetUrl = `${targetBase}/api/${segments.map(encodeURIComponent).join('/')}${search}`

  const headers = new Headers()
  req.headers.forEach((value, key) => {
    const lower = key.toLowerCase()
    if (!HOP_BY_HOP_HEADERS.has(lower) && !lower.startsWith('x-vercel-')) {
      headers.set(key, value)
    }
  })

  if (process.env.INTERNAL_PROXY_SECRET) {
    headers.set('x-internal-proxy-secret', process.env.INTERNAL_PROXY_SECRET)
  }

  const init: RequestInit = {
    method: req.method,
    headers,
    cache: 'no-store',
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    const bodyText = await req.text()
    if (bodyText) init.body = bodyText
  }

  try {
    const upstream = await fetch(targetUrl, init)
    const responseHeaders = new Headers()
    const contentType = upstream.headers.get('content-type')
    if (contentType) responseHeaders.set('content-type', contentType)
    const etag = upstream.headers.get('etag')
    if (etag) responseHeaders.set('etag', etag)
    const retryAfter = upstream.headers.get('retry-after')
    if (retryAfter) responseHeaders.set('retry-after', retryAfter)
    responseHeaders.set('cache-control', 'no-store, max-age=0')

    if (upstream.status === 304) {
      return new NextResponse(null, { status: 304, headers: responseHeaders })
    }

    const body = await upstream.arrayBuffer()
    return new NextResponse(body, {
      status: upstream.status,
      headers: responseHeaders,
    })
  } catch {
    return NextResponse.json(
      { success: false, error: 'Upstream service temporarily unavailable' },
      { status: 502 }
    )
  }
}

export const GET = proxyToBackend
export const POST = proxyToBackend
export const PUT = proxyToBackend
export const PATCH = proxyToBackend
export const DELETE = proxyToBackend
