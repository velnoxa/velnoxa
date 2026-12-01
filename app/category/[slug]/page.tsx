'use client'

import React, { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { ProductCard } from '@/components/product-card'
import { CategoryIcon } from '@/components/category-icon'
import { categories, getProductsByCategory, products as defaultProducts } from '@/lib/data'

type SortKey = 'featured' | 'rating' | 'price-low' | 'price-high'

export default function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = React.use(params)
  const category = categories.find((c) => c.slug === slug)

  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [sort, setSort] = useState<SortKey>('featured')

  useEffect(() => {
    if (!category) {
      setLoading(false)
      return
    }

    const loadCategory = async () => {
      let source = [...defaultProducts]
      try {
        const localRaw = localStorage.getItem('velnoxa_custom_products')
        if (localRaw) {
          const parsed = JSON.parse(localRaw)
          if (Array.isArray(parsed)) source = [...parsed, ...source]
        }
      } catch {}

      try {
        const res = await fetch('/api/products')
        if (res.ok) {
          const dbData = await res.json()
          if (Array.isArray(dbData) && dbData.length > 0) {
            source = [...dbData, ...source]
          }
        }
      } catch {}

      setItems(getProductsByCategory(slug, source))
      setLoading(false)
    }

    loadCategory()
  }, [slug, category])

  const sortedItems = useMemo(() => {
    if (sort === 'price-low') return [...items].sort((a, b) => a.price - b.price)
    if (sort === 'price-high') return [...items].sort((a, b) => b.price - a.price)
    if (sort === 'rating') return [...items].sort((a, b) => (b.rating || 0) - (a.rating || 0))
    return items
  }, [items, sort])

  if (!category) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-center">
        <h1 className="mb-3 text-2xl font-bold text-foreground">Category Not Found</h1>
        <Link href="/" className="text-sm font-semibold text-primary hover:underline">
          Go Home
        </Link>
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

        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-card p-4 sm:p-5">
          <div className="flex items-center gap-4">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary/12 text-primary sm:size-14">
              <CategoryIcon name={category.icon} className="size-6 sm:size-7" />
            </span>
            <div>
              <h1 className="text-xl font-bold text-foreground sm:text-2xl">{category.name}</h1>
              <p className="text-xs text-muted-foreground sm:text-sm">
                {category.blurb} · {items.length} products
              </p>
            </div>
          </div>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            aria-label="Sort products"
            className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-primary"
          >
            <option value="featured">Sort: Featured</option>
            <option value="rating">Top Rated</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
          </select>
        </div>

        {loading ? (
          <div className="py-20 text-center text-muted-foreground">
            <p>Loading {category.name}...</p>
          </div>
        ) : sortedItems.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {sortedItems.map((p, idx) => (
              <ProductCard key={`${p.id}-${idx}`} product={p} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-border bg-card p-12 text-center">
            <p className="text-foreground">No products in this category yet.</p>
            <Link
              href="/"
              className="mt-3 inline-block text-sm font-semibold text-primary hover:underline"
            >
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