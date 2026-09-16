import Link from 'next/link'
import Image from 'next/image'
import { Truck, ShieldCheck, RotateCcw, Tag } from 'lucide-react'

const perks = [
  { icon: Truck, title: 'Free Delivery', sub: 'On orders over ₹499' },
  { icon: RotateCcw, title: 'Easy Returns', sub: '7-day return policy' },
  { icon: ShieldCheck, title: 'Secure Payments', sub: '100% protected' },
  { icon: Tag, title: 'Best Prices', sub: 'Deals every day' },
]

export function HeroSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 pt-6">
      <div className="relative overflow-hidden rounded-2xl border border-border bg-card">
        <Image
          src="/hero-shopping.png"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-40"
        />
        <div className="relative flex flex-col gap-5 px-6 py-12 sm:px-12 sm:py-16 md:max-w-xl">
          <span className="w-fit rounded-full bg-primary/20 px-3 py-1 text-xs font-semibold text-primary">
            Velnoxa Mega Sale · Up to 70% off
          </span>
          <h1 className="text-3xl font-extrabold leading-tight text-foreground text-balance sm:text-5xl">
            Everything you love, delivered fast.
          </h1>
          <p className="max-w-md text-sm text-muted-foreground sm:text-base">
            Discover millions of products across electronics, fashion, home and more — all at prices
            that make you smile.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/category/electronics"
              className="rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
            >
              Shop Now
            </Link>
            <Link
              href="/search"
              className="rounded-full border border-border bg-background/60 px-6 py-3 text-sm font-semibold text-foreground backdrop-blur transition hover:border-primary"
            >
              Explore Deals
            </Link>
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
        {perks.map((p) => (
          <div
            key={p.title}
            className="flex items-center gap-3 rounded-xl border border-border bg-card p-3"
          >
            <span className="flex size-10 items-center justify-center rounded-full bg-primary/12 text-primary">
              <p.icon className="size-5" />
            </span>
            <div>
              <p className="text-sm font-semibold text-foreground">{p.title}</p>
              <p className="text-xs text-muted-foreground">{p.sub}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
