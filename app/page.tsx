'use client'

import React, { useEffect, useState } from 'react'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { HeroSection } from '@/components/hero-section'
import { CategoryGrid } from '@/components/category-grid'
import { ProductRail } from '@/components/product-rail'
import { products as defaultProducts } from '@/lib/data'

export default function HomePage() {
  const [allProducts, setAllProducts] = useState<any[]>(defaultProducts)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadLiveProducts = async () => {
      try {
        const res = await fetch('/api/products')
        const data = await res.json()

        if (Array.isArray(data) && data.length > 0) {
          setAllProducts(data)
        } else {
          setAllProducts(defaultProducts)
        }
      } catch {
        setAllProducts(defaultProducts)
      } finally {
        setLoading(false)
      }
    }

    loadLiveProducts()
  }, [])

  const deals = allProducts.filter((p) => p.badge || (p.mrp || p.originalPrice || 0) > p.price)
  const cakesAndBiscuits = allProducts.filter(
    (p) => p.category === 'cakes' || p.category === 'biscuits' || p.category === 'Cakes' || p.category === 'Biscuits',
  )
  const snacksAndDecor = allProducts.filter(
    (p) =>
      p.category === 'namkeen' ||
      p.category === 'chocolate' ||
      p.category === 'decoration' ||
      p.category === 'Namkeen' ||
      p.category === 'Chocolate' ||
      p.category === 'Decoration Items',
  )

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main>
        <HeroSection />
        <CategoryGrid />

        {loading ? (
          <div className="py-12 text-center text-sm text-muted-foreground animate-pulse">
            Loading Velnoxa - Cake &amp; Decoration Hub...
          </div>
        ) : (
          <>
            <ProductRail title="Trending Deals" products={deals.slice(0, 8)} viewAllHref="/search" />
            <ProductRail
              title="Fresh Cakes &amp; Biscuits"
              products={cakesAndBiscuits.slice(0, 8)}
              viewAllHref="/category/cakes"
            />
            <ProductRail
              title="Namkeen, Chocolates &amp; Decor"
              products={snacksAndDecor.slice(0, 8)}
              viewAllHref="/category/decoration"
            />
          </>
        )}
      </main>
      <SiteFooter />
    </div>
  )
}