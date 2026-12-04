'use client'

import React, { useEffect, useState } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import {
  Heart,
  ShoppingBag,
  CreditCard,
  Star,
  Truck,
  ShieldCheck,
  ArrowLeft,
  Minus,
  Plus,
} from 'lucide-react'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { useStore } from '@/components/store-provider'
import { formatPrice, discountPercent, getProduct, normalizeCategorySlug } from '@/lib/data'
import { cn } from '@/lib/utils'

const CAKE_WEIGHTS = [
  { label: '0.5 kg', multiplier: 1 },
  { label: '1 kg', multiplier: 1.85 },
  { label: '1.5 kg', multiplier: 2.65 },
  { label: '2 kg', multiplier: 3.4 },
]

export default function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = React.use(params)

  const router = useRouter()
  const { addToCart, toggleWishlist, isWishlisted } = useStore()

  const [product, setProduct] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [qty, setQty] = useState(1)
  const [selectedWeight, setSelectedWeight] = useState(CAKE_WEIGHTS[0])
  const [selectedTaste, setSelectedTaste] = useState('')
  const [eggless, setEggless] = useState(true)
  const [cakeMessage, setCakeMessage] = useState('')

  useEffect(() => {
    const loadProduct = async () => {
      let found: any = getProduct(id) || null

      if (!found) {
        try {
          const localProducts = localStorage.getItem('velnoxa_custom_products')
          if (localProducts) {
            const parsed = JSON.parse(localProducts)
            found = parsed.find((p: any) => p.id === id) || null
          }
        } catch {}
      }

      if (!found) {
        try {
          const res = await fetch('/api/products')
          if (res.ok) {
            const dbList = await res.json()
            if (Array.isArray(dbList)) {
              found = dbList.find((p: any) => p.id === id || p._id === id) || null
            }
          }
        } catch {}
      }

      setProduct(found)
      if (found) {
        const tasteList =
          Array.isArray(found.flavors) && found.flavors.length > 0
            ? found.flavors
            : ['Chocolaty', 'Creamy & Velvet', 'Fruity & Classic']
        setSelectedTaste(tasteList[0])
      }
      setLoading(false)
    }

    loadProduct()
  }, [id])

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col justify-between bg-background">
        <SiteHeader />
        <main className="flex flex-1 items-center justify-center text-muted-foreground animate-pulse">
          Loading product details...
        </main>
        <SiteFooter />
      </div>
    )
  }

  if (!product) {
    return (
      <div className="flex min-h-screen flex-col justify-between bg-background">
        <SiteHeader />
        <main className="flex flex-1 flex-col items-center justify-center p-4 text-center">
          <h1 className="mb-4 text-4xl font-bold">404</h1>
          <h2 className="mb-2 text-xl font-semibold">Product Not Found</h2>
          <p className="mb-6 text-muted-foreground">
            Sorry, this product is no longer available or the link is invalid.
          </p>
          <button
            onClick={() => router.push('/')}
            className="rounded-xl bg-primary px-6 py-3 font-bold text-primary-foreground"
          >
            Go Back Home
          </button>
        </main>
        <SiteFooter />
      </div>
    )
  }

  const wished = isWishlisted(product.id)
  const title = product.name || product.title || 'Velnoxa Product'
  const isCake = normalizeCategorySlug(product.category) === 'cakes'
  const tasteOptions: string[] =
    Array.isArray(product.flavors) && product.flavors.length > 0
      ? product.flavors
      : ['Chocolaty', 'Creamy & Velvet', 'Fruity & Classic']
  const activeTaste = selectedTaste || tasteOptions[0]
  const basePrice = Number(product.price) || 0
  const baseMrp = Number(product.originalPrice || product.mrp || basePrice)
  const unitPrice = isCake ? Math.round(basePrice * selectedWeight.multiplier) : basePrice
  const unitMrp = isCake ? Math.round(baseMrp * selectedWeight.multiplier) : baseMrp
  const rating = product.rating || 4.8
  const stockCount = product.stock ?? 20
  const variantLabel = isCake
    ? `${selectedWeight.label} · ${activeTaste} · ${eggless ? '100% Eggless' : 'Classic (With Egg)'}`
    : undefined

  const handleAddToCart = () => {
    addToCart(product.id, qty, {
      unitPrice,
      variantLabel,
      cakeMessage: isCake ? cakeMessage.trim() : undefined,
    })
  }

  const handleBuyNow = () => {
    localStorage.setItem(
      'direct_buy_item',
      JSON.stringify({
        ...product,
        name: title,
        price: unitPrice,
        qty,
        variantLabel,
        cakeMessage: isCake ? cakeMessage.trim() : undefined,
      }),
    )
    router.push('/checkout')
  }

  return (
    <div className="flex min-h-screen flex-col justify-between bg-background">
      <SiteHeader />

      <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:py-8">
        <button
          onClick={() => router.back()}
          className="mb-5 flex items-center gap-2 text-sm text-muted-foreground transition hover:text-foreground"
        >
          <ArrowLeft className="size-4" /> Back to Store
        </button>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:gap-12">
          <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-border bg-secondary">
            <Image
              src={product.image || '/placeholder.svg'}
              alt={title}
              fill
              className="object-cover"
            />
            <button
              onClick={() => toggleWishlist(product.id)}
              aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
              className="absolute right-4 top-4 flex size-10 items-center justify-center rounded-full bg-background/80 text-foreground shadow-sm backdrop-blur transition hover:scale-105 hover:text-primary"
            >
              <Heart className={cn('size-5', wished && 'fill-primary text-primary')} />
            </button>
          </div>

          <div className="flex flex-col">
            <p className="mb-2 text-sm font-semibold capitalize text-primary">{product.category}</p>
            <h1 className="mb-3 text-2xl font-bold text-foreground sm:text-3xl">{title}</h1>

            <div className="mb-4 flex items-center gap-3">
              <span className="flex items-center gap-1 rounded-md bg-primary/15 px-2 py-1 text-sm font-bold text-primary">
                {rating} <Star className="size-4 fill-primary" />
              </span>
              <span className="text-sm text-muted-foreground">In Stock ({stockCount} units)</span>
            </div>

            {product.description && (
              <p className="mb-5 text-sm leading-relaxed text-muted-foreground sm:text-base">
                {product.description}
              </p>
            )}

            <div className="mb-6 flex items-end gap-3">
              <span className="text-3xl font-extrabold text-foreground sm:text-4xl">
                {formatPrice(unitPrice)}
              </span>
              {unitMrp > unitPrice && (
                <>
                  <span className="mb-1 text-lg text-muted-foreground line-through">
                    {formatPrice(unitMrp)}
                  </span>
                  <span className="mb-1.5 rounded bg-accent/10 px-2 py-0.5 text-sm font-bold text-accent">
                    {discountPercent(unitPrice, unitMrp)}% OFF
                  </span>
                </>
              )}
            </div>

            {/* Cake Customization Options */}
            {isCake && (
              <div className="mb-6 space-y-4 rounded-2xl border border-border bg-card p-4">
                <div>
                  <span className="mb-2 block text-xs font-bold uppercase tracking-wide text-muted-foreground">
                    Select Weight
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {CAKE_WEIGHTS.map((w) => (
                      <button
                        key={w.label}
                        type="button"
                        onClick={() => setSelectedWeight(w)}
                        className={cn(
                          'rounded-full border px-3.5 py-1.5 text-xs font-bold transition',
                          selectedWeight.label === w.label
                            ? 'border-primary bg-primary text-primary-foreground'
                            : 'border-border bg-background text-foreground hover:border-primary',
                        )}
                      >
                        {w.label} ({formatPrice(Math.round(basePrice * w.multiplier))})
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="mb-2 block text-xs font-bold uppercase tracking-wide text-muted-foreground">
                    Choose Taste / Flavor
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {tasteOptions.map((taste) => (
                      <button
                        key={taste}
                        type="button"
                        onClick={() => setSelectedTaste(taste)}
                        className={cn(
                          'rounded-full border px-3.5 py-1.5 text-xs font-bold transition',
                          activeTaste === taste
                            ? 'border-primary bg-primary text-primary-foreground'
                            : 'border-border bg-background text-foreground hover:border-primary',
                        )}
                      >
                        {taste}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="mb-2 block text-xs font-bold uppercase tracking-wide text-muted-foreground">
                    Dietary Preference
                  </span>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setEggless(true)}
                      className={cn(
                        'rounded-full border px-3.5 py-1.5 text-xs font-bold transition',
                        eggless
                          ? 'border-emerald-500 bg-emerald-500/15 text-emerald-300'
                          : 'border-border bg-background text-foreground',
                      )}
                    >
                      100% Eggless
                    </button>
                    <button
                      type="button"
                      onClick={() => setEggless(false)}
                      className={cn(
                        'rounded-full border px-3.5 py-1.5 text-xs font-bold transition',
                        !eggless
                          ? 'border-primary bg-primary/15 text-primary'
                          : 'border-border bg-background text-foreground',
                      )}
                    >
                      Classic (With Egg)
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="cake-msg-input"
                    className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-muted-foreground"
                  >
                    Message on Cake (Optional)
                  </label>
                  <input
                    id="cake-msg-input"
                    type="text"
                    maxLength={45}
                    value={cakeMessage}
                    onChange={(e) => setCakeMessage(e.target.value)}
                    placeholder="e.g. Happy Birthday Ananya!"
                    className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary"
                  />
                </div>
              </div>
            )}

            {/* Quantity */}
            <div className="mb-5 flex items-center gap-3">
              <span className="text-sm font-semibold text-foreground">Quantity</span>
              <div className="flex items-center rounded-xl border border-border bg-card">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="flex size-9 items-center justify-center text-foreground hover:text-primary"
                  aria-label="Decrease quantity"
                >
                  <Minus className="size-4" />
                </button>
                <span className="w-8 text-center text-sm font-bold text-foreground">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => q + 1)}
                  className="flex size-9 items-center justify-center text-foreground hover:text-primary"
                  aria-label="Increase quantity"
                >
                  <Plus className="size-4" />
                </button>
              </div>
            </div>

            <div className="mb-8 grid grid-cols-2 gap-3 sm:gap-4">
              <button
                onClick={handleAddToCart}
                className="flex items-center justify-center gap-2 rounded-xl border-2 border-primary py-3.5 text-sm font-bold text-primary transition hover:bg-primary/5 sm:py-4"
              >
                <ShoppingBag className="size-5" />
                Add to Cart
              </button>

              <button
                onClick={handleBuyNow}
                className="flex items-center justify-center gap-2 rounded-xl bg-primary py-3.5 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/20 transition hover:opacity-90 sm:py-4"
              >
                <CreditCard className="size-5" />
                Buy Now ({formatPrice(unitPrice * qty)})
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 border-t border-border pt-6 sm:grid-cols-2">
              <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-4">
                <div className="rounded-lg bg-primary/10 p-2 text-primary">
                  <Truck className="size-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-foreground">Free Delivery (0–3 km)</p>
                  <p className="text-xs text-muted-foreground">Min ₹199 · Up to 10 km</p>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-4">
                <div className="rounded-lg bg-primary/10 p-2 text-primary">
                  <ShieldCheck className="size-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-foreground">50% or 100% Pay</p>
                  <p className="text-xs text-muted-foreground">Flexible UPI &amp; Card checkout</p>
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