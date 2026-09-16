"use client"

import React, { useEffect, useState } from 'react'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { HeroSection } from '@/components/hero-section'
import { CategoryGrid } from '@/components/category-grid'
import { ProductRail } from '@/components/product-rail'
import { products as dummyProducts } from '@/lib/data'

export default function HomePage() {
  const [allProducts, setAllProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  // 🎯 MongoDB Database से लाइव प्रोडक्ट्स लोड करने का फंक्शन
  useEffect(() => {
    const loadLiveProducts = async () => {
      try {
        const res = await fetch('/api/products')
        const data = await res.json()
        
        if (Array.isArray(data) && data.length > 0) {
          // अगर डेटाबेस में असली प्रोडक्ट्स मिल गए
          setAllProducts(data)
        } else {
          // अगर डेटाबेस खाली है, तो फ़ाइल वाला डमी डेटा दिखाओ ताकि स्टोर सुंदर दिखे
          setAllProducts(dummyProducts)
        }
      } catch (error) {
        console.error("Database connection issue, using fallback data:", error)
        setAllProducts(dummyProducts)
      } finally {
        setLoading(false)
      }
    }

    loadLiveProducts()
  }, [])

  // 🛒 लाइव डेटाबेस प्रोडक्ट्स के आधार पर फ़िल्टर और सॉर्टिंग लॉजिक
  const deals = allProducts.filter((p) => p.badge || p.originalPrice > p.price)
  const trending = [...allProducts].sort((a, b) => (b.reviews || 0) - (a.reviews || 0)).slice(0, 8)
  const topRated = [...allProducts].sort((a, b) => (b.rating || 5) - (a.rating || 0)).slice(0, 4)

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main>
        <HeroSection />
        <CategoryGrid />
        
        {loading ? (
          <div className="text-center py-12 text-sm text-muted-foreground animate-pulse">
            Velnoxa Hub Loading Live Store...
          </div>
        ) : (
          <>
            <ProductRail title="Deals of the Day" products={deals} viewAllHref="/search" />
            <ProductRail title="Trending Now" products={trending} viewAllHref="/search" />
            <ProductRail title="Top Rated" products={topRated} viewAllHref="/search" />
          </>
        )}
      </main>
      <SiteFooter />
    </div>
  )
}