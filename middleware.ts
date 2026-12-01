import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Admin authentication is handled cleanly via in-app session cookies in /admin
// so customers never receive browser Basic Auth popups on page prefetch.
export function middleware(_req: NextRequest) {
  return NextResponse.next()
}

export const config = {
  matcher: ['/admin/:path*', '/admin'],
}