import { NextResponse } from 'next/server'
import {
  ADMIN_COOKIE_NAME,
  createAdminSessionToken,
  isAdminAuthenticated,
  verifyAdminCredentials,
} from '@/lib/admin-auth'

export async function GET() {
  const authenticated = await isAdminAuthenticated()
  return NextResponse.json({ authenticated })
}

export async function POST(request: Request) {
  try {
    const body = await request.json()

    if (body.action === 'logout') {
      const res = NextResponse.json({ ok: true, authenticated: false })
      res.cookies.delete(ADMIN_COOKIE_NAME)
      return res
    }

    const username = String(body.username || '').trim()
    const password = String(body.password || '')

    if (!verifyAdminCredentials(username, password)) {
      return NextResponse.json({ error: 'Invalid username or password.' }, { status: 401 })
    }

    const token = createAdminSessionToken()
    const res = NextResponse.json({ ok: true, authenticated: true })
    res.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    })
    return res
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 })
  }
}
