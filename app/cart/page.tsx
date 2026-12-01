'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { Minus, Plus, Trash2, ShoppingCart, MapPin, AlertCircle } from 'lucide-react'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { useStore } from '@/components/store-provider'
import { formatPrice } from '@/lib/data'
import { SHOP_INFO } from '@/lib/delivery'

export default function CartPage() {
  const router = useRouter()
  const { cart, setQty, removeFromCart, cartTotal, findProduct } = useStore()

  const items = cart
    .map((i) => ({
      ...i,
      product: findProduct(i.id)!,
      effectivePrice: Number(i.unitPrice ?? findProduct(i.id)?.price ?? 0),
    }))
    .filter((i) => i.product)

  const needsMoreForDelivery = cartTotal > 0 && cartTotal < SHOP_INFO.minOrderAmount
  const remaining = Math.max(0, SHOP_INFO.minOrderAmount - cartTotal)

  function handleProceedCheckout() {
    localStorage.removeItem('direct_buy_item')
    router.push('/checkout?mode=cart')
  }

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-4 py-6">
        <h1 className="mb-2 text-2xl font-bold text-foreground">Your Cart</h1>
        <p className="mb-6 flex items-center gap-1.5 text-xs text-muted-foreground sm:text-sm">
          <MapPin className="size-4 shrink-0 text-primary" />
          Delivery within 10 km of {SHOP_INFO.shortAddress} · Free within 3 km (min ₹
          {SHOP_INFO.minOrderAmount})
        </p>

        {items.length === 0 ? (
          <div className="flex flex-col items-center rounded-2xl border border-border bg-card p-12 text-center sm:p-16">
            <ShoppingCart className="size-14 text-muted-foreground" />
            <p className="mt-4 text-lg font-semibold text-foreground">Your cart is empty</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Add cakes, biscuits, namkeen, chocolates or decoration items to get started.
            </p>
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
              {items.map(({ cartKey, product, qty, effectivePrice, variantLabel, cakeMessage }) => (
                <div
                  key={cartKey}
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
                    {variantLabel && (
                      <p className="mt-0.5 text-xs font-medium text-primary">{variantLabel}</p>
                    )}
                    {cakeMessage && (
                      <p className="text-xs text-muted-foreground">Message: &quot;{cakeMessage}&quot;</p>
                    )}
                    <p className="mt-1 text-base font-bold text-foreground">
                      {formatPrice(effectivePrice)}
                    </p>
                    <div className="mt-auto flex items-center justify-between pt-2">
                      <div className="flex items-center rounded-lg border border-border">
                        <button
                          onClick={() => setQty(cartKey, qty - 1)}
                          className="flex size-8 items-center justify-center text-foreground hover:text-primary"
                          aria-label="Decrease"
                        >
                          <Minus className="size-4" />
                        </button>
                        <span className="w-8 text-center text-sm font-semibold text-foreground">
                          {qty}
                        </span>
                        <button
                          onClick={() => setQty(cartKey, qty + 1)}
                          className="flex size-8 items-center justify-center text-foreground hover:text-primary"
                          aria-label="Increase"
                        >
                          <Plus className="size-4" />
                        </button>
                      </div>
                      <button
                        onClick={() => removeFromCart(cartKey)}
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
              <h2 className="text-lg font-bold text-foreground">Order Summary</h2>
              <div className="mt-4 space-y-2.5 text-sm">
                <div className="flex justify-between text-muted-foreground">
                  <span>Items Subtotal</span>
                  <span className="font-semibold text-foreground">{formatPrice(cartTotal)}</span>
                </div>

                <div className="space-y-1 rounded-lg border border-border bg-background/60 p-3 text-xs text-muted-foreground">
                  <p className="font-semibold text-foreground">10 km Delivery Slabs:</p>
                  <p>• 0 – 3 km: FREE (min ₹199 booking)</p>
                  <p>• 3 – 5 km: ₹29 | 5 – 8 km: ₹39 | 8 – 10 km: ₹49</p>
                  <p className="font-medium text-primary">
                    • Pay 50% Half Advance or 100% Full Payment at checkout!
                  </p>
                </div>

                {needsMoreForDelivery && (
                  <div className="flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 p-2.5 text-xs text-amber-200">
                    <AlertCircle className="mt-0.5 size-4 shrink-0 text-amber-400" />
                    <span>
                      Add <strong>{formatPrice(remaining)}</strong> more for home delivery (min ₹
                      {SHOP_INFO.minOrderAmount}), or choose Self-Pickup at checkout.
                    </span>
                  </div>
                )}
              </div>

              <button
                onClick={handleProceedCheckout}
                className="mt-5 w-full rounded-xl bg-primary py-3 text-sm font-semibold text-primary-foreground hover:opacity-90"
              >
                Proceed to Checkout ({formatPrice(cartTotal)})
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
