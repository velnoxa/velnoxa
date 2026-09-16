"use client"

import React, { useEffect, useState } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { Heart, ShoppingBag, CreditCard, Star, Truck, ShieldCheck, ArrowLeft } from 'lucide-react'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { useStore } from '@/components/store-provider'
import { formatPrice, discountPercent } from '@/lib/data'
import { cn } from '@/lib/utils'

export default function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  // 🎯 Next.js के नए नियम के मुताबिक params को React.use() से अनरैप किया
  const { id } = React.use(params)
  
  const router = useRouter()
  const { addToCart, toggleWishlist, isWishlisted } = useStore()
  
  const [product, setProduct] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // LocalStorage से इस ID वाला प्रोडक्ट ढूंढो
    const localProducts = localStorage.getItem("velnoxa_custom_products")
    if (localProducts) {
      const parsed = JSON.parse(localProducts)
      const foundProduct = parsed.find((p: any) => p.id === id)
      
      if (foundProduct) {
        setProduct(foundProduct)
      }
    }
    setLoading(false)
  }, [id])

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex flex-col justify-between">
        <SiteHeader />
        <main className="flex-1 flex items-center justify-center text-muted-foreground animate-pulse">
          Loading product details...
        </main>
        <SiteFooter />
      </div>
    )
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-background flex flex-col justify-between">
        <SiteHeader />
        <main className="flex-1 flex flex-col items-center justify-center p-4 text-center">
          <h1 className="text-4xl font-bold mb-4">404</h1>
          <h2 className="text-xl font-semibold mb-2">Product Not Found</h2>
          <p className="text-muted-foreground mb-6">Bhai, lagta hai yeh product store se hata diya gaya hai ya link galat hai.</p>
          <button 
            onClick={() => router.push('/')} 
            className="bg-primary text-primary-foreground px-6 py-3 rounded-xl font-bold"
          >
            Go Back Home
          </button>
        </main>
        <SiteFooter />
      </div>
    )
  }

  const wished = isWishlisted(product.id)
  const price = Number(product.price) || 0
  const mrp = Number(product.originalPrice || product.mrp || price)
  const rating = product.rating || 4.5

  const handleBuyNow = () => {
    localStorage.setItem("direct_buy_item", JSON.stringify(product))
    router.push('/checkout')
  }

  return (
    <div className="min-h-screen bg-background flex flex-col justify-between">
      <SiteHeader />
      
      <main className="mx-auto max-w-7xl w-full px-4 py-8">
        <button 
          onClick={() => router.back()} 
          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6 transition"
        >
          <ArrowLeft className="size-4" /> Back to Store
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
          
          {/* Left: Product Image */}
          <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-secondary border border-border">
            <Image
              src={product.image || '/placeholder.svg'}
              alt={product.title}
              fill
              className="object-cover"
            />
            <button
              onClick={() => toggleWishlist(product.id)}
              className="absolute right-4 top-4 flex size-10 items-center justify-center rounded-full bg-background/80 text-foreground backdrop-blur shadow-sm transition hover:text-primary hover:scale-105"
            >
              <Heart className={cn('size-5', wished && 'fill-primary text-primary')} />
            </button>
          </div>

          {/* Right: Product Details */}
          <div className="flex flex-col">
            <p className="text-sm font-semibold text-primary mb-2">{product.category}</p>
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-4">
              {product.title}
            </h1>
            
            <div className="flex items-center gap-3 mb-6">
              <span className="flex items-center gap-1 rounded-md bg-primary/15 px-2 py-1 text-sm font-bold text-primary">
                {rating} <Star className="size-4 fill-primary" />
              </span>
              <span className="text-sm text-muted-foreground">in Stock ({product.stock} units)</span>
            </div>

            <div className="flex items-end gap-3 mb-8">
              <span className="text-4xl font-extrabold text-foreground">{formatPrice(price)}</span>
              {mrp > price && (
                <>
                  <span className="text-lg text-muted-foreground line-through mb-1">{formatPrice(mrp)}</span>
                  <span className="text-sm font-bold text-accent mb-1.5 px-2 py-0.5 rounded bg-accent/10">
                    {discountPercent(price, mrp)}% OFF
                  </span>
                </>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4 mb-8">
              <button
                onClick={() => addToCart(product.id)}
                className="flex items-center justify-center gap-2 rounded-xl border-2 border-primary text-primary py-4 text-sm font-bold transition hover:bg-primary/5"
              >
                <ShoppingBag className="size-5" />
                Add to Cart
              </button>
              
              <button
                onClick={handleBuyNow}
                className="flex items-center justify-center gap-2 rounded-xl bg-primary text-primary-foreground py-4 text-sm font-bold transition hover:opacity-90 shadow-lg shadow-primary/20"
              >
                <CreditCard className="size-5" />
                Buy Now
              </button>
            </div>

            {/* Extra Info Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-6 border-t border-border">
              <div className="flex items-center gap-3 p-4 rounded-xl bg-card border border-border">
                <div className="p-2 bg-primary/10 rounded-lg text-primary"><Truck className="size-5" /></div>
                <div>
                  <p className="text-sm font-bold text-foreground">Free Delivery</p>
                  <p className="text-xs text-muted-foreground">On orders over ₹500</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 rounded-xl bg-card border border-border">
                <div className="p-2 bg-primary/10 rounded-lg text-primary"><ShieldCheck className="size-5" /></div>
                <div>
                  <p className="text-sm font-bold text-foreground">Secure Payment</p>
                  <p className="text-xs text-muted-foreground">100% safe checkout</p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </main>
      
      <SiteFooter />
    </div>
  )
}