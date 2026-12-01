import { NextResponse } from 'next/server'
import { isAdminAuthenticated } from '@/lib/admin-auth'
import { getShopSettings, updateShopSettings } from '@/lib/server-store'

export async function GET() {
  return NextResponse.json(await getShopSettings())
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const body = await request.json()
    const patch: Record<string, any> = {}

    if (typeof body.shopLat === 'number' && !Number.isNaN(body.shopLat)) {
      patch.shopLat = body.shopLat
    }
    if (typeof body.shopLng === 'number' && !Number.isNaN(body.shopLng)) {
      patch.shopLng = body.shopLng
    }
    if (typeof body.upiId === 'string' && body.upiId.trim()) {
      patch.upiId = body.upiId.trim()
    }
    if (typeof body.whatsappNumber === 'string' && body.whatsappNumber.trim()) {
      patch.whatsappNumber = body.whatsappNumber.trim()
    }
    if (typeof body.shopAddress === 'string' && body.shopAddress.trim()) {
      patch.shopAddress = body.shopAddress.trim()
    }

    const updated = await updateShopSettings(patch)
    return NextResponse.json({ success: true, settings: updated })
  } catch {
    return NextResponse.json({ error: 'Invalid settings payload' }, { status: 400 })
  }
}
