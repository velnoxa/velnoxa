import Link from 'next/link'
import Image from 'next/image'
import { Truck, Sparkles, ShieldCheck, Cake } from 'lucide-react'

const perks = [
  { icon: Truck, title: 'Free Delivery (0–3 km)', sub: 'Min ₹199 · Up to 10 km' },
  { icon: ShieldCheck, title: '50% or 100% Pay', sub: 'Half advance or full pay' },
  { icon: Cake, title: 'Fresh Daily Bake', sub: 'Cakes, biscuits & snacks' },
  { icon: Sparkles, title: 'Party Ready Decor', sub: 'Balloons, candles & toppers' },
]

export function HeroSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 pt-4 sm:pt-6">
      <div className="relative overflow-hidden rounded-2xl border border-border bg-card">
        <Image
          src="/hero-bakery.svg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-90"
        />
        <div className="relative flex flex-col gap-4 px-5 py-9 sm:gap-5 sm:px-10 sm:py-14 lg:max-w-2xl lg:px-12 lg:py-16">
          <span className="w-fit rounded-full bg-primary/20 px-3 py-1 text-xs font-semibold text-primary">
            Velnoxa - Cake &amp; Decoration Hub · Bhilwal, Barabanki
          </span>
          <h1 className="text-2xl font-extrabold leading-tight text-foreground text-balance sm:text-4xl lg:text-5xl">
            Fresh Cakes, Snacks &amp; Party Decorations, Delivered in 10 km.
          </h1>
          <p className="max-w-lg text-sm text-muted-foreground sm:text-base">
            Serving Modhu Ka Purva Mod, Makanpur, Bhilwal &amp; nearby Barabanki within 10 km. Free
            delivery under 3 km (min ₹199) with 50% advance or full payment!
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              href="/category/cakes"
              className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90 sm:px-6 sm:py-3"
            >
              Order Cakes
            </Link>
            <Link
              href="/category/decoration"
              className="rounded-full border border-border bg-background/70 px-5 py-2.5 text-sm font-semibold text-foreground backdrop-blur transition hover:border-primary sm:px-6 sm:py-3"
            >
              Decoration Items
            </Link>
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {perks.map((p) => (
          <div
            key={p.title}
            className="flex items-center gap-3 rounded-xl border border-border bg-card p-3"
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/12 text-primary sm:size-10">
              <p.icon className="size-4 sm:size-5" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-foreground sm:text-sm">{p.title}</p>
              <p className="truncate text-[11px] text-muted-foreground sm:text-xs">{p.sub}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
