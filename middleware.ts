import { NextRequest, NextResponse } from 'next/server'

function getAllowedOrigins(): string[] {
  const configured = process.env.ALLOWED_ORIGINS
  if (configured) {
    return configured
      .split(',')
      .map((o) => o.trim())
      .filter(Boolean)
  }
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
  return [siteUrl, 'http://localhost:3000', 'http://127.0.0.1:3000']
}

export function middleware(request: NextRequest) {
  const origin = request.headers.get('origin')
  const allowedOrigins = getAllowedOrigins()
  const isAllowedOrigin = !origin || allowedOrigins.includes(origin)

  if (request.nextUrl.pathname.startsWith('/api') && request.method === 'OPTIONS') {
    const preflightHeaders: Record<string, string> = {
      'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Max-Age': '86400',
    }
    if (origin && isAllowedOrigin) {
      preflightHeaders['Access-Control-Allow-Origin'] = origin
    }
    return new NextResponse(null, { status: 204, headers: preflightHeaders })
  }

  const response = NextResponse.next()

  // Security headers
  response.headers.set('X-Content-Type-Options', 'nosniff')
  response.headers.set('X-Frame-Options', 'SAMEORIGIN')
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')

  if (request.nextUrl.pathname.startsWith('/api') && origin && isAllowedOrigin) {
    response.headers.set('Access-Control-Allow-Origin', origin)
    response.headers.set('Vary', 'Origin')
  }

  return response
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
