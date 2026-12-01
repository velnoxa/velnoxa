import Link from 'next/link'
import { categories } from '@/lib/data'
import { CategoryIcon } from '@/components/category-icon'

export function CategoryGrid() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:py-8">
      <div className="mb-5 flex items-end justify-between gap-2">
        <div>
          <h2 className="text-xl font-bold text-foreground sm:text-2xl">Shop by Category</h2>
          <p className="text-xs text-muted-foreground sm:text-sm">
            Explore Cakes, Biscuits, Namkeen, Chocolate &amp; Decoration Items
          </p>
        </div>
        <Link href="/search" className="shrink-0 text-sm font-semibold text-primary hover:underline">
          View all
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {categories.map((c) => (
          <Link
            key={c.slug}
            href={`/category/${c.slug}`}
            className="group flex flex-col items-center gap-2.5 rounded-2xl border border-border bg-card p-4 text-center transition hover:border-primary hover:shadow-lg hover:shadow-primary/10 active:scale-[0.98]"
          >
            <span className="flex size-12 items-center justify-center rounded-full bg-primary/12 text-primary transition group-hover:bg-primary group-hover:text-primary-foreground sm:size-14">
              <CategoryIcon name={c.icon} className="size-6 sm:size-7" />
            </span>
            <div>
              <p className="text-sm font-semibold text-foreground">{c.name}</p>
              <p className="mt-0.5 text-xs text-muted-foreground line-clamp-2">{c.blurb}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}
