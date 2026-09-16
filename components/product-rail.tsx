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
  if (!products || products.length === 0) return null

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
        {products.map((p, index) => (
          <ProductCard key={`${p.id}-${index}`} product={p} />
        ))}
      </div>
    </section>
  )
}