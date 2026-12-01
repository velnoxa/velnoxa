'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { Heart, Star, ShoppingBag, CreditCard } from 'lucide-react'
import { useStore } from '@/components/store-provider'
import { discountPercent, formatPrice } from '@/lib/data'
import { cn } from '@/lib/utils'

export function ProductCard({ product }: { product: any }) {
  const { addToCart, toggleWishlist, isWishlisted } = useStore()
  const router = useRouter()
  const wished = isWishlisted(product.id)

  const name = product.name || product.title || 'Velnoxa Product'
  const brand = product.brand || 'Velnoxa'
  const price = Number(product.price) || 0
  const mrp = Number(product.mrp || product.originalPrice || price)
  const rating = product.rating || 4.8
  const reviews = product.reviews || 0

  const handleBuyNow = (e: React.MouseEvent) => {
    e.preventDefault()
    localStorage.setItem('direct_buy_item', JSON.stringify({ ...product, name }))
    router.push('/checkout')
  }

  return (
    <div className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card transition hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5">
      <div className="relative">
        <Link href={`/product/${product.id}`} className="block">
          <div className="relative aspect-square overflow-hidden bg-secondary">
            <Image
              src={product.image || '/placeholder.svg'}
              alt={name}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover transition duration-300 group-hover:scale-105"
            />
          </div>
        </Link>
        {product.badge && (
          <span className="absolute left-2 top-2 rounded-md bg-primary px-2 py-0.5 text-[10px] font-bold text-primary-foreground sm:py-1 sm:text-[11px]">
            {product.badge}
          </span>
        )}
        <button
          onClick={() => toggleWishlist(product.id)}
          aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
          className="absolute right-2 top-2 flex size-8 items-center justify-center rounded-full bg-background/80 text-foreground backdrop-blur transition hover:text-primary"
        >
          <Heart className={cn('size-4', wished && 'fill-primary text-primary')} />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-2.5 sm:p-3.5">
        <p className="truncate text-[11px] text-muted-foreground sm:text-xs">{brand}</p>
        <Link href={`/product/${product.id}`}>
          <h3 className="mt-0.5 line-clamp-2 min-h-[2.4rem] text-xs font-semibold text-foreground hover:text-primary sm:text-sm">
            {name}
          </h3>
        </Link>

        <div className="mt-1.5 flex items-center gap-1.5">
          <span className="flex items-center gap-0.5 rounded bg-primary/15 px-1.5 py-0.5 text-[11px] font-semibold text-primary sm:text-xs">
            {rating} <Star className="size-3 fill-primary" />
          </span>
          <span className="text-[11px] text-muted-foreground sm:text-xs">
            ({reviews.toLocaleString()})
          </span>
        </div>

        <div className="mt-2 flex flex-wrap items-baseline gap-1.5 sm:gap-2">
          <span className="text-sm font-bold text-foreground sm:text-base">{formatPrice(price)}</span>
          {mrp > price && (
            <>
              <span className="text-[11px] text-muted-foreground line-through sm:text-xs">
                {formatPrice(mrp)}
              </span>
              <span className="text-[11px] font-semibold text-accent sm:text-xs">
                {discountPercent(price, mrp)}% off
              </span>
            </>
          )}
        </div>

        <div className="mt-auto grid grid-cols-2 gap-1.5 pt-3 sm:gap-2">
          <button
            onClick={() => addToCart(product.id)}
            className="flex min-h-9 items-center justify-center gap-1 rounded-lg border border-primary px-1.5 py-2 text-[11px] font-bold text-primary transition hover:bg-primary/5 sm:text-xs"
          >
            <ShoppingBag className="size-3.5 shrink-0" />
            <span className="truncate">Add</span>
          </button>

          <button
            onClick={handleBuyNow}
            className="flex min-h-9 items-center justify-center gap-1 rounded-lg bg-primary px-1.5 py-2 text-[11px] font-bold text-primary-foreground transition hover:opacity-90 sm:text-xs"
          >
            <CreditCard className="size-3.5 shrink-0" />
            <span className="truncate">Buy Now</span>
          </button>
        </div>
      </div>
    </div>
  )
}