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
  const rating = product.rating || 5.0
  const reviews = product.reviews || 0

  // 🎯 Buy Now का अपडेटेड फंक्शन जो सीधे चेकआउट पेज पर भेजेगा
  const handleBuyNow = (e: React.MouseEvent) => {
    e.preventDefault() 
    
    // इस प्रोडक्ट को डायरेक्ट बाई के लिए लोकल स्टोरेज में सेव कर रहे हैं
    localStorage.setItem("direct_buy_item", JSON.stringify(product))
    
    // सीधे चेकआउट वाले पेज पर रीडायरेक्ट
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
              sizes="(max-width: 768px) 50vw, 25vw"
              className="object-cover transition duration-300 group-hover:scale-105"
            />
          </div>
        </Link>
        {product.badge && (
          <span className="absolute left-2 top-2 rounded-md bg-primary px-2 py-1 text-[11px] font-bold text-primary-foreground">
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

      <div className="flex flex-1 flex-col p-3">
        <p className="text-xs text-muted-foreground">{brand}</p>
        <Link href={`/product/${product.id}`}>
          <h3 className="mt-0.5 line-clamp-2 text-sm font-medium text-foreground hover:text-primary">
            {name}
          </h3>
        </Link>

        <div className="mt-1.5 flex items-center gap-1.5">
          <span className="flex items-center gap-0.5 rounded bg-primary/15 px-1.5 py-0.5 text-xs font-semibold text-primary">
            {rating} <Star className="size-3 fill-primary" />
          </span>
          <span className="text-xs text-muted-foreground">({reviews.toLocaleString()})</span>
        </div>

        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-base font-bold text-foreground">{formatPrice(price)}</span>
          {mrp > price && (
            <>
              <span className="text-xs text-muted-foreground line-through">{formatPrice(mrp)}</span>
              <span className="text-xs font-semibold text-accent">
                {discountPercent(price, mrp)}% off
              </span>
            </>
          )}
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            onClick={() => addToCart(product.id)}
            className="flex items-center justify-center gap-1 rounded-lg border border-primary text-primary py-2 text-xs font-bold transition hover:bg-primary/5"
          >
            <ShoppingBag className="size-3.5" />
            Add to Cart
          </button>
          
          <button
            onClick={handleBuyNow}
            className="flex items-center justify-center gap-1 rounded-lg bg-primary text-primary-foreground py-2 text-xs font-bold transition hover:opacity-90"
          >
            <CreditCard className="size-3.5" />
            Buy Now
          </button>
        </div>
      </div>
    </div>
  )
}