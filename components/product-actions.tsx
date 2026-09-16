'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Heart, Minus, Plus, ShoppingCart, Zap } from 'lucide-react'
import { useStore } from '@/components/store-provider'
import { cn } from '@/lib/utils'

export function ProductActions({ productId }: { productId: string }) {
  const { addToCart, toggleWishlist, isWishlisted } = useStore()
  const router = useRouter()
  const [qty, setQty] = useState(1)
  const wished = isWishlisted(productId)

  function buyNow() {
    addToCart(productId, qty)
    router.push('/cart')
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <span className="text-sm font-medium text-foreground">Quantity</span>
        <div className="flex items-center rounded-lg border border-border">
          <button
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            className="flex size-9 items-center justify-center text-foreground hover:text-primary"
            aria-label="Decrease quantity"
          >
            <Minus className="size-4" />
          </button>
          <span className="w-8 text-center text-sm font-semibold text-foreground">{qty}</span>
          <button
            onClick={() => setQty((q) => q + 1)}
            className="flex size-9 items-center justify-center text-foreground hover:text-primary"
            aria-label="Increase quantity"
          >
            <Plus className="size-4" />
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          onClick={() => addToCart(productId, qty)}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-primary bg-primary/10 py-3 text-sm font-semibold text-primary transition hover:bg-primary/20"
        >
          <ShoppingCart className="size-5" /> Add to Cart
        </button>
        <button
          onClick={buyNow}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
        >
          <Zap className="size-5" /> Buy Now
        </button>
        <button
          onClick={() => toggleWishlist(productId)}
          aria-label="Toggle wishlist"
          className="flex items-center justify-center gap-2 rounded-xl border border-border py-3 text-sm font-semibold text-foreground transition hover:border-primary sm:w-12"
        >
          <Heart className={cn('size-5', wished && 'fill-primary text-primary')} />
          <span className="sm:hidden">Wishlist</span>
        </button>
      </div>
    </div>
  )
}
