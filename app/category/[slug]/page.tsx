"use client"

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { ProductCard } from '@/components/product-card'
import { CategoryIcon } from '@/components/category-icon'
import { categories } from '@/lib/data'

export default function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = React.use(params)
  const category = categories.find((c) => c.slug === slug)
  
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!category) return

    // 1. Local storage se products nikalo
    const localProducts = localStorage.getItem("velnoxa_custom_products")
    
    if (localProducts) {
      const parsed = JSON.parse(localProducts)
      
      // 2. Ekdam solid matching logic
      const filtered = parsed.filter((p: any) => {
        if (!p.category) return false
        
        // Yeh logic "Home & Living" ko "home-and-living" ya "home-living" dono se match kara dega
        const cleanProductCat = p.category.toLowerCase().replace(/[^a-z0-9]/g, '')
        const cleanSlug = slug.toLowerCase().replace(/[^a-z0-9]/g, '')
        
        // Agar admin ki category me 'home' aur 'living' dono hai, aur URL me bhi vahi hai:
        if (cleanProductCat.includes('home') && cleanProductCat.includes('living') && cleanSlug.includes('home') && cleanSlug.includes('living')) {
          return true
        }
        
        return cleanProductCat === cleanSlug
      })
      
      setItems(filtered)
    }
    setLoading(false)
  }, [slug, category])

  if (!category) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center">
        <h1 className="text-2xl font-bold text-white mb-4">Category Not Found</h1>
        <Link href="/" className="text-primary hover:underline">Go Home</Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-4 py-6">
        <nav className="mb-4 text-sm text-muted-foreground">
          <Link href="/" className="hover:text-primary">
            Home
          </Link>{' '}
          / <span className="text-foreground">{category.name}</span>
        </nav>

        <div className="mb-6 flex items-center gap-4 rounded-2xl border border-border bg-card p-5">
          <span className="flex size-14 items-center justify-center rounded-full bg-primary/12 text-primary">
            <CategoryIcon name={category.icon} className="size-7" />
          </span>
          <div>
            <h1 className="text-2xl font-bold text-foreground">{category.name}</h1>
            <p className="text-sm text-muted-foreground">
              {category.blurb} · {items.length} products
            </p>
          </div>
        </div>

        {loading ? (
          <div className="py-20 text-center text-muted-foreground">
            <p>Loading {category.name} products...</p>
          </div>
        ) : items.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {items.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-border bg-card p-12 text-center">
            <p className="text-foreground">No products in this category yet.</p>
            <Link href="/" className="mt-3 inline-block text-sm font-semibold text-primary hover:underline">
              Continue shopping
            </Link>
          </div>
        )}

        <div className="mt-10">
          <h2 className="mb-4 text-lg font-bold text-foreground">Browse other categories</h2>
          <div className="flex flex-wrap gap-2">
            {categories
              .filter((c) => c.slug !== slug)
              .map((c) => (
                <Link
                  key={c.slug}
                  href={`/category/${c.slug}`}
                  className="rounded-full border border-border bg-card px-4 py-2 text-sm text-foreground transition hover:border-primary hover:text-primary"
                >
                  {c.name}
                </Link>
              ))}
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}