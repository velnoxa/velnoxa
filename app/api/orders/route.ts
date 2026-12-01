import { NextResponse } from 'next/server'
import {
  calculateDistanceKm,
  calculatePaymentSplit,
  getDeliveryQuote,
  SHOP_INFO,
} from '@/lib/delivery'
import { createOrder, getOrders, getShopSettings, type OrderRecord } from '@/lib/server-store'

export async function GET() {
  return NextResponse.json(await getOrders())
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const items = Array.isArray(body.items) ? body.items : []
    if (items.length === 0) {
      return NextResponse.json({ error: 'Order must contain at least one item.' }, { status: 400 })
    }

    const sanitizedItems = items.map((item: any) => ({
      id: String(item.id || ''),
      name: String(item.name || item.title || 'Velnoxa Item'),
      price: Math.max(0, Number(item.price) || 0),
      qty: Math.max(1, Math.floor(Number(item.qty) || 1)),
      image: item.image ? String(item.image) : '/placeholder.svg',
      variantLabel: item.variantLabel ? String(item.variantLabel) : undefined,
      cakeMessage: item.cakeMessage ? String(item.cakeMessage) : undefined,
    }))

    const subtotal = sanitizedItems.reduce((sum: number, i: any) => sum + i.price * i.qty, 0)
    const isPickup = Boolean(body.isPickup)

    if (!isPickup && subtotal < SHOP_INFO.minOrderAmount) {
      return NextResponse.json(
        {
          error: `Minimum booking amount is ₹${SHOP_INFO.minOrderAmount} for delivery.`,
        },
        { status: 400 },
      )
    }

    const settings = await getShopSettings()
    let distanceKm = Number(body.distanceKm) || 0

    if (
      !isPickup &&
      typeof body.customerLat === 'number' &&
      typeof body.customerLng === 'number'
    ) {
      distanceKm = calculateDistanceKm(
        settings.shopLat,
        settings.shopLng,
        body.customerLat,
        body.customerLng,
      )
    }

    const quote = getDeliveryQuote(distanceKm, subtotal, isPickup)
    if (!quote.serviceable) {
      return NextResponse.json(
        { error: quote.reason || 'Delivery not available at this location.' },
        { status: 400 },
      )
    }

    const grandTotal = subtotal + quote.deliveryFee
    const paymentMode = body.paymentMode === 'full' ? 'full' : 'half'
    const split = calculatePaymentSplit(grandTotal, paymentMode)

    const order: OrderRecord = {
      id: 'VLX-' + Math.floor(100000 + Math.random() * 900000),
      createdAt: new Date().toISOString(),
      date: new Date().toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
      customerName: String(body.customerName || '').trim(),
      phone: String(body.phone || '').trim(),
      address: isPickup
        ? `Self-Pickup at ${settings.shopAddress}`
        : String(body.address || '').trim(),
      areaLabel: body.areaLabel ? String(body.areaLabel) : undefined,
      pincode: body.pincode ? String(body.pincode).trim() : undefined,
      customerLat: typeof body.customerLat === 'number' ? body.customerLat : null,
      customerLng: typeof body.customerLng === 'number' ? body.customerLng : null,
      isPickup,
      distanceKm: quote.distanceKm,
      deliverySlot: String(body.deliverySlot || 'Express (Within 2 Hours)'),
      cakeNote: body.cakeNote ? String(body.cakeNote).trim() : undefined,
      items: sanitizedItems,
      subtotal,
      deliveryFee: quote.deliveryFee,
      total: grandTotal,
      paymentMode: split.paymentMode,
      paymentMethod: body.paymentMethod === 'card' ? 'card' : 'upi',
      upiRef: body.upiRef ? String(body.upiRef).trim() : undefined,
      payNow: split.payNow,
      dueOnDelivery: split.dueOnDelivery,
      balancePaid: split.dueOnDelivery === 0,
      status: 'Order Received',
    }

    if (!order.customerName || !order.phone || (!isPickup && !order.address)) {
      return NextResponse.json(
        { error: 'Name, phone number, and delivery address are required.' },
        { status: 400 },
      )
    }

    const saved = await createOrder(order)
    return NextResponse.json({ success: true, order: saved }, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Invalid order request.' }, { status: 400 })
  }
}
