'use client'

import Link from 'next/link'
import { Heart } from 'lucide-react'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { ProductCard } from '@/components/product-card'
import { useStore } from '@/components/store-provider'
import { getProduct } from '@/lib/data'

export default function WishlistPage() {
  const { wishlist } = useStore()
  const items = wishlist.map((id) => getProduct(id)!).filter(Boolean)

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-4 py-6">
        <h1 className="mb-6 flex items-center gap-2 text-2xl font-bold text-foreground">
          <Heart className="size-6 text-primary" /> Your Wishlist
        </h1>

        {items.length === 0 ? (
          <div className="flex flex-col items-center rounded-2xl border border-border bg-card p-16 text-center">
            <Heart className="size-14 text-muted-foreground" />
            <p className="mt-4 text-lg font-semibold text-foreground">Your wishlist is empty</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Tap the heart on any product to save it here.
            </p>
            <Link
              href="/"
              className="mt-5 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90"
            >
              Discover Products
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {items.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  )
}
