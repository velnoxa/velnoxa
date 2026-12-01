'use client'

import { useSearchParams } from 'next/navigation'
import { useMemo, useState } from 'react'
import { Search as SearchIcon } from 'lucide-react'
import { ProductCard } from '@/components/product-card'
import { useStore } from '@/components/store-provider'
import { categories, normalizeCategorySlug } from '@/lib/data'

type SortKey = 'relevance' | 'price-low' | 'price-high' | 'rating'

export function SearchResults() {
  const params = useSearchParams()
  const q = params.get('q') ?? ''
  const { allProducts } = useStore()

  const [activeCat, setActiveCat] = useState<string>('all')
  const [sort, setSort] = useState<SortKey>('relevance')

  const results = useMemo(() => {
    const query = q.trim().toLowerCase()
    let list = allProducts.filter((p: any) => {
      const title = (p.name || p.title || '').toLowerCase()
      const brand = (p.brand || '').toLowerCase()
      const cat = (p.category || '').toLowerCase()
      const matchQ = !query || title.includes(query) || brand.includes(query) || cat.includes(query)
      const matchCat = activeCat === 'all' || normalizeCategorySlug(p.category) === activeCat
      return matchQ && matchCat
    })

    if (sort === 'price-low') list = [...list].sort((a, b) => a.price - b.price)
    if (sort === 'price-high') list = [...list].sort((a, b) => b.price - a.price)
    if (sort === 'rating') list = [...list].sort((a, b) => (b.rating || 0) - (a.rating || 0))
    return list
  }, [allProducts, q, activeCat, sort])

  return (
    <div>
      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-bold text-foreground sm:text-2xl">
            <SearchIcon className="size-6 text-primary" />
            {q ? `Results for "${q}"` : 'All Products'}
          </h1>
          <p className="text-sm text-muted-foreground">{results.length} products found</p>
        </div>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as SortKey)}
          className="w-fit rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground outline-none focus:border-primary"
        >
          <option value="relevance">Sort: Relevance</option>
          <option value="price-low">Price: Low to High</option>
          <option value="price-high">Price: High to Low</option>
          <option value="rating">Rating</option>
        </select>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        <FilterChip active={activeCat === 'all'} onClick={() => setActiveCat('all')}>
          All
        </FilterChip>
        {categories.map((c) => (
          <FilterChip key={c.slug} active={activeCat === c.slug} onClick={() => setActiveCat(c.slug)}>
            {c.name}
          </FilterChip>
        ))}
      </div>

      {results.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {results.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-border bg-card p-12 text-center">
          <p className="text-foreground">No products match your search.</p>
          <p className="mt-1 text-sm text-muted-foreground">Try a different keyword or category.</p>
        </div>
      )}
    </div>
  )
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      onClick={onClick}
      className={
        'rounded-full border px-4 py-1.5 text-sm transition ' +
        (active
          ? 'border-primary bg-primary text-primary-foreground'
          : 'border-border bg-card text-foreground hover:border-primary')
      }
    >
      {children}
    </button>
  )
}
