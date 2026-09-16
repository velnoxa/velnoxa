import Link from 'next/link'
import { categories } from '@/lib/data'
import { CategoryIcon } from '@/components/category-icon'

export function CategoryGrid() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-5 flex items-end justify-between">
        <div>
          <h2 className="text-xl font-bold text-foreground sm:text-2xl">Shop by Category</h2>
          <p className="text-sm text-muted-foreground">Tap an icon to explore the collection</p>
        </div>
        <Link href="/category/electronics" className="text-sm font-semibold text-primary hover:underline">
          View all
        </Link>
      </div>
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6">
        {categories.map((c) => (
          <Link
            key={c.slug}
            href={`/category/${c.slug}`}
            className="group flex flex-col items-center gap-3 rounded-xl border border-border bg-card p-4 text-center transition hover:border-primary hover:shadow-lg hover:shadow-primary/10"
          >
            <span className="flex size-14 items-center justify-center rounded-full bg-primary/12 text-primary transition group-hover:bg-primary group-hover:text-primary-foreground">
              <CategoryIcon name={c.icon} className="size-7" />
            </span>
            <div>
              <p className="text-sm font-semibold text-foreground">{c.name}</p>
              <p className="mt-0.5 hidden text-xs text-muted-foreground sm:block">{c.blurb}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}
