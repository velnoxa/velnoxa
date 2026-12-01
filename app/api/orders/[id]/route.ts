import { NextResponse } from 'next/server'
import { isAdminAuthenticated } from '@/lib/admin-auth'
import { updateOrder, type OrderStatus } from '@/lib/server-store'

const ALLOWED_STATUSES: OrderStatus[] = [
  'Order Received',
  'Preparing / Baking',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
]

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const { id } = await context.params
    const body = await request.json()
    const patch: { status?: OrderStatus; balancePaid?: boolean } = {}

    if (body.status && ALLOWED_STATUSES.includes(body.status)) {
      patch.status = body.status
    }
    if (typeof body.balancePaid === 'boolean') {
      patch.balancePaid = body.balancePaid
    }

    const updated = await updateOrder(id, patch)
    if (!updated) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 })
    }

    return NextResponse.json({ success: true, order: updated })
  } catch {
    return NextResponse.json({ error: 'Failed to update order' }, { status: 400 })
  }
}
