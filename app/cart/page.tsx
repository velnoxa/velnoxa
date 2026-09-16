'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useState } from 'react'
import { Minus, Plus, Trash2, ShoppingCart, CheckCircle2 } from 'lucide-react'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { useStore } from '@/components/store-provider'
import { formatPrice, getProduct } from '@/lib/data'

export default function CartPage() {
  const { cart, setQty, removeFromCart, cartTotal, placeOrder } = useStore()
  const [placed, setPlaced] = useState(false)

  const items = cart.map((i) => ({ ...i, product: getProduct(i.id)! })).filter((i) => i.product)
  const delivery = cartTotal > 499 || cartTotal === 0 ? 0 : 49
  const grandTotal = cartTotal + delivery

  function handlePlaceOrder() {
    placeOrder()
    setPlaced(true)
  }

  if (placed) {
    return (
      <div className="min-h-screen bg-background">
        <SiteHeader />
        <main className="mx-auto flex max-w-2xl flex-col items-center px-4 py-20 text-center">
          <CheckCircle2 className="size-16 text-accent" />
          <h1 className="mt-4 text-2xl font-bold text-foreground">Order placed successfully!</h1>
          <p className="mt-2 text-muted-foreground">
            Thank you for shopping with Velnoxa. Your order is being processed.
          </p>
          <div className="mt-6 flex gap-3">
            <Link
              href="/orders"
              className="rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90"
            >
              View Orders
            </Link>
            <Link
              href="/"
              className="rounded-full border border-border px-6 py-3 text-sm font-semibold text-foreground hover:border-primary"
            >
              Continue Shopping
            </Link>
          </div>
        </main>
        <SiteFooter />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-4 py-6">
        <h1 className="mb-6 text-2xl font-bold text-foreground">Your Cart</h1>

        {items.length === 0 ? (
          <div className="flex flex-col items-center rounded-2xl border border-border bg-card p-16 text-center">
            <ShoppingCart className="size-14 text-muted-foreground" />
            <p className="mt-4 text-lg font-semibold text-foreground">Your cart is empty</p>
            <p className="mt-1 text-sm text-muted-foreground">Add products to get started.</p>
            <Link
              href="/"
              className="mt-5 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90"
            >
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="space-y-3 lg:col-span-2">
              {items.map(({ product, qty }) => (
                <div
                  key={product.id}
                  className="flex gap-4 rounded-xl border border-border bg-card p-3"
                >
                  <Link
                    href={`/product/${product.id}`}
                    className="relative size-24 shrink-0 overflow-hidden rounded-lg bg-secondary"
                  >
                    <Image
                      src={product.image || '/placeholder.svg'}
                      alt={product.name}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  </Link>
                  <div className="flex flex-1 flex-col">
                    <Link
                      href={`/product/${product.id}`}
                      className="line-clamp-2 text-sm font-medium text-foreground hover:text-primary"
                    >
                      {product.name}
                    </Link>
                    <p className="text-xs text-muted-foreground">{product.brand}</p>
                    <p className="mt-1 text-base font-bold text-foreground">
                      {formatPrice(product.price)}
                    </p>
                    <div className="mt-auto flex items-center justify-between">
                      <div className="flex items-center rounded-lg border border-border">
                        <button
                          onClick={() => setQty(product.id, qty - 1)}
                          className="flex size-8 items-center justify-center text-foreground hover:text-primary"
                          aria-label="Decrease"
                        >
                          <Minus className="size-4" />
                        </button>
                        <span className="w-8 text-center text-sm font-semibold text-foreground">
                          {qty}
                        </span>
                        <button
                          onClick={() => setQty(product.id, qty + 1)}
                          className="flex size-8 items-center justify-center text-foreground hover:text-primary"
                          aria-label="Increase"
                        >
                          <Plus className="size-4" />
                        </button>
                      </div>
                      <button
                        onClick={() => removeFromCart(product.id)}
                        className="flex items-center gap-1 text-sm text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="size-4" /> Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="h-fit rounded-xl border border-border bg-card p-5">
              <h2 className="text-lg font-bold text-foreground">Price Details</h2>
              <div className="mt-4 space-y-3 text-sm">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal</span>
                  <span className="text-foreground">{formatPrice(cartTotal)}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Delivery</span>
                  <span className={delivery === 0 ? 'text-accent' : 'text-foreground'}>
                    {delivery === 0 ? 'FREE' : formatPrice(delivery)}
                  </span>
                </div>
                <div className="border-t border-border pt-3">
                  <div className="flex justify-between text-base font-bold text-foreground">
                    <span>Total</span>
                    <span>{formatPrice(grandTotal)}</span>
                  </div>
                </div>
              </div>
              <button
                onClick={handlePlaceOrder}
                className="mt-5 w-full rounded-xl bg-primary py-3 text-sm font-semibold text-primary-foreground hover:opacity-90"
              >
                Place Order
              </button>
              <Link
                href="/"
                className="mt-3 block text-center text-sm font-semibold text-primary hover:underline"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  )
}
