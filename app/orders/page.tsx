'use client'

import Link from 'next/link'
import Image from 'next/image'
import { Package, Truck, Clock, CheckCircle2 } from 'lucide-react'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { useStore } from '@/components/store-provider'
import { formatPrice, getProduct } from '@/lib/data'

const statusConfig = {
  Delivered: { icon: CheckCircle2, className: 'text-accent bg-accent/12' },
  Shipped: { icon: Truck, className: 'text-primary bg-primary/12' },
  Processing: { icon: Clock, className: 'text-muted-foreground bg-muted' },
}

export default function OrdersPage() {
  const { orders } = useStore()

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-4xl px-4 py-6">
        <h1 className="mb-6 flex items-center gap-2 text-2xl font-bold text-foreground">
          <Package className="size-6 text-primary" /> Your Orders
        </h1>

        {orders.length === 0 ? (
          <div className="flex flex-col items-center rounded-2xl border border-border bg-card p-16 text-center">
            <Package className="size-14 text-muted-foreground" />
            <p className="mt-4 text-lg font-semibold text-foreground">No orders yet</p>
            <Link
              href="/"
              className="mt-5 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90"
            >
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const cfg = statusConfig[order.status]
              const StatusIcon = cfg.icon
              return (
                <div key={order.id} className="rounded-xl border border-border bg-card p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
                    <div>
                      <p className="text-sm font-semibold text-foreground">Order {order.id}</p>
                      <p className="text-xs text-muted-foreground">Placed on {order.date}</p>
                    </div>
                    <span
                      className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${cfg.className}`}
                    >
                      <StatusIcon className="size-4" /> {order.status}
                    </span>
                  </div>

                  <div className="mt-3 space-y-3">
                    {order.items.map((item) => {
                      const product = getProduct(item.id)
                      if (!product) return null
                      return (
                        <div key={item.id} className="flex items-center gap-3">
                          <Link
                            href={`/product/${product.id}`}
                            className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-secondary"
                          >
                            <Image
                              src={product.image || '/placeholder.svg'}
                              alt={product.name}
                              fill
                              sizes="56px"
                              className="object-cover"
                            />
                          </Link>
                          <div className="flex-1">
                            <Link
                              href={`/product/${product.id}`}
                              className="line-clamp-1 text-sm font-medium text-foreground hover:text-primary"
                            >
                              {product.name}
                            </Link>
                            <p className="text-xs text-muted-foreground">Qty: {item.qty}</p>
                          </div>
                          <span className="text-sm font-semibold text-foreground">
                            {formatPrice(product.price * item.qty)}
                          </span>
                        </div>
                      )
                    })}
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
                    <span className="text-sm text-muted-foreground">Total</span>
                    <span className="text-base font-bold text-foreground">
                      {formatPrice(order.total)}
                    </span>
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
