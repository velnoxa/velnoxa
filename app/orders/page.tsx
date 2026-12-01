'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Package, Truck, Clock, CheckCircle2, ChefHat, XCircle } from 'lucide-react'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { useStore } from '@/components/store-provider'
import { formatPrice } from '@/lib/data'

const statusConfig: Record<string, { icon: any; className: string }> = {
  Delivered: { icon: CheckCircle2, className: 'text-emerald-400 bg-emerald-500/15' },
  'Out for Delivery': { icon: Truck, className: 'text-primary bg-primary/15' },
  'Preparing / Baking': { icon: ChefHat, className: 'text-amber-400 bg-amber-500/15' },
  'Order Received': { icon: Clock, className: 'text-sky-400 bg-sky-500/15' },
  Cancelled: { icon: XCircle, className: 'text-red-400 bg-red-500/15' },
  Shipped: { icon: Truck, className: 'text-primary bg-primary/15' },
  Processing: { icon: Clock, className: 'text-muted-foreground bg-muted' },
}

export default function OrdersPage() {
  const { orders: localOrders, findProduct } = useStore()
  const [serverOrders, setServerOrders] = useState<any[]>([])

  useEffect(() => {
    fetch('/api/orders')
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        if (Array.isArray(data)) setServerOrders(data)
      })
      .catch(() => {})
  }, [])

  // Merge server orders (authoritative status) with local orders
  const mergedOrders = (() => {
    const map = new Map<string, any>()
    for (const o of localOrders) map.set(o.id, o)
    for (const o of serverOrders) map.set(o.id, o)
    return Array.from(map.values())
  })()

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-4xl px-4 py-6">
        <h1 className="mb-6 flex items-center gap-2 text-2xl font-bold text-foreground">
          <Package className="size-6 text-primary" /> Your Orders
        </h1>

        {mergedOrders.length === 0 ? (
          <div className="flex flex-col items-center rounded-2xl border border-border bg-card p-12 text-center sm:p-16">
            <Package className="size-14 text-muted-foreground" />
            <p className="mt-4 text-lg font-semibold text-foreground">No orders yet</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Place your first cake or party decoration order to track it here.
            </p>
            <Link
              href="/"
              className="mt-5 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90"
            >
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {mergedOrders.map((order) => {
              const cfg = statusConfig[order.status] || statusConfig['Order Received']
              const StatusIcon = cfg.icon
              return (
                <div key={order.id} className="rounded-xl border border-border bg-card p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
                    <div>
                      <p className="text-sm font-semibold text-foreground">Order #{order.id}</p>
                      <p className="text-xs text-muted-foreground">
                        Placed on {order.date}
                        {order.deliverySlot ? ` · ${order.deliverySlot}` : ''}
                      </p>
                    </div>
                    <span
                      className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${cfg.className}`}
                    >
                      <StatusIcon className="size-4" /> {order.status}
                    </span>
                  </div>

                  <div className="mt-3 space-y-3">
                    {order.items.map((item: any, idx: number) => {
                      const fallback = findProduct(item.id)
                      const itemName = item.name || fallback?.name || 'Velnoxa Item'
                      const itemPrice = Number(item.price ?? fallback?.price ?? 0)
                      const itemImage = item.image || fallback?.image || '/placeholder.svg'
                      return (
                        <div key={`${item.id}-${idx}`} className="flex items-center gap-3">
                          <Link
                            href={`/product/${item.id}`}
                            className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-secondary"
                          >
                            <Image
                              src={itemImage}
                              alt={itemName}
                              fill
                              sizes="56px"
                              className="object-cover"
                            />
                          </Link>
                          <div className="flex-1">
                            <Link
                              href={`/product/${item.id}`}
                              className="line-clamp-1 text-sm font-medium text-foreground hover:text-primary"
                            >
                              {itemName}
                            </Link>
                            {item.variantLabel && (
                              <p className="text-xs text-primary">{item.variantLabel}</p>
                            )}
                            {item.cakeMessage && (
                              <p className="text-xs text-muted-foreground">
                                Message: &quot;{item.cakeMessage}&quot;
                              </p>
                            )}
                            <p className="text-xs text-muted-foreground">Qty: {item.qty}</p>
                          </div>
                          <span className="text-sm font-semibold text-foreground">
                            {formatPrice(itemPrice * item.qty)}
                          </span>
                        </div>
                      )
                    })}
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-sm">
                    <div className="text-xs text-muted-foreground">
                      {order.payNow !== undefined && (
                        <span>
                          Paid: <strong className="text-primary">{formatPrice(order.payNow)}</strong>{' '}
                          · Balance Due:{' '}
                          <strong className="text-foreground">
                            {formatPrice(order.balancePaid ? 0 : order.dueOnDelivery || 0)}
                          </strong>
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground">Total:</span>
                      <span className="text-base font-bold text-foreground">
                        {formatPrice(order.total)}
                      </span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  )
}
