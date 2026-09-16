"use client"

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ProductCard } from '@/components/product-card'
import type { Product } from '@/lib/data'

export function ProductRail({
  title,
  products,
  viewAllHref,
}: {
  title: string
  products: Product[]
  viewAllHref?: string
}) {
  const [allProducts, setAllProducts] = useState<Product[]>([])

  useEffect(() => {
    const localProducts = localStorage.getItem("velnoxa_custom_products")
    
    if (localProducts) {
      const parsedLocal = JSON.parse(localProducts)
      
      // 🎯 यहाँ हम Title (Deals, Trending, Top Rated) के हिसाब से सामान अलग-अलग करेंगे
      let filtered: Product[] = []
      const currentTitle = title.toLowerCase()

      if (currentTitle.includes('deals')) {
        // Deals of the day: जिनका डिस्काउंट ज्यादा हो या जो सबसे नए हों (शुरुआत के 4)
        filtered = parsedLocal.slice(0, 4)
      } else if (currentTitle.includes('trending')) {
        // Trending now: मान लेते हैं बीच के प्रोडक्ट्स (या उल्टा लिस्ट से 4)
        filtered = parsedLocal.slice().reverse().slice(0, 4)
      } else if (currentTitle.includes('top rxated') || currentTitle.includes('top rated')) {
        // Top Rated: जिनकी रेटिंग 5 हो या बचे हुए प्रोडक्ट्स
        filtered = parsedLocal.filter((p: any) => p.rating >= 4.5).slice(0, 4)
      } else {
        // अगर कोई और नाम हो तो सारे दिखा दो
        filtered = parsedLocal
      }

      setAllProducts(filtered)
    } else {
      setAllProducts([])
    }
  }, [products, title])

  if (allProducts.length === 0) return null

  return (
    <section className="mx-auto max-w-7xl px-4 py-6">
      <div className="mb-4 flex items-end justify-between">
        <h2 className="text-xl font-bold text-foreground sm:text-2xl">{title}</h2>
        {viewAllHref && (
          <Link href={viewAllHref} className="text-sm font-semibold text-primary hover:underline">
            View all
          </Link>
        )}
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {allProducts.map((p, index) => (
          <ProductCard key={`${p.id}-${index}`} product={p} />
        ))}
      </div>
    </section>
  )
}