import crypto from 'node:crypto'
import { cookies } from 'next/headers'

export const ADMIN_COOKIE_NAME = 'velnoxa_admin_session'

function getSigningSecret() {
  return (
    process.env.ADMIN_SESSION_SECRET ||
    `${process.env.ADMIN_USERNAME || 'rishabh_verma_02'}:${process.env.ADMIN_PASSWORD || 'rishabh735574'}:velnoxa`
  )
}

export function verifyAdminCredentials(username: string, password: string) {
  const validUser = process.env.ADMIN_USERNAME || 'rishabh_verma_02'
  const validPwd = process.env.ADMIN_PASSWORD || 'rishabh735574'
  return username === validUser && password === validPwd
}

export function createAdminSessionToken() {
  const issuedAt = Date.now().toString()
  const sig = crypto.createHmac('sha256', getSigningSecret()).update(issuedAt).digest('hex')
  return `${issuedAt}.${sig}`
}

export function verifyAdminSessionToken(token?: string | null) {
  if (!token || !token.includes('.')) return false
  const [issuedAt, sig] = token.split('.')
  if (!issuedAt || !sig) return false
  const expected = crypto.createHmac('sha256', getSigningSecret()).update(issuedAt).digest('hex')
  try {
    return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))
  } catch {
    return false
  }
}

export async function isAdminAuthenticated() {
  const store = await cookies()
  const token = store.get(ADMIN_COOKIE_NAME)?.value
  return verifyAdminSessionToken(token)
}
