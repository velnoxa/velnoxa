'use client'

import React, { useEffect, useState, useRef } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Heart, ShoppingCart, User, Search, Menu, Package, X, Home } from 'lucide-react'
import { useStore } from '@/components/store-provider'
import { categories, products as catalogProducts } from '@/lib/data'
import { cn } from '@/lib/utils'

export function SiteHeader() {
  const { cartCount, wishlist } = useStore()
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [mobileOpen, setMobileOpen] = useState(false)

  const [allProducts, setAllProducts] = useState<any[]>(catalogProducts)
  const [showSuggestions, setShowSuggestions] = useState(false)
  const searchRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    try {
      const local = localStorage.getItem('velnoxa_custom_products')
      if (local) {
        const custom = JSON.parse(local)
        if (Array.isArray(custom) && custom.length > 0) {
          setAllProducts([...custom, ...catalogProducts])
        }
      }
    } catch {}

    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSuggestions(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const q = query.trim().toLowerCase()
  const suggestions =
    q === ''
      ? []
      : allProducts
          .filter((p) => {
            const title = (p.name || p.title || '').toLowerCase()
            const cat = (p.category || '').toLowerCase()
            return title.includes(q) || cat.includes(q)
          })
          .slice(0, 5)

  function submitSearch(e: React.FormEvent) {
    e.preventDefault()
    setShowSuggestions(false)
    setMobileOpen(false)
    router.push(query.trim() ? `/search?q=${encodeURIComponent(query.trim())}` : '/search')
  }

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2.5 sm:gap-5 sm:py-3">
        <button
          className="text-foreground md:hidden"
          onClick={() => setMobileOpen((o) => !o)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>

        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <span className="flex size-9 items-center justify-center rounded-lg bg-primary font-bold text-primary-foreground shadow-sm">
            V
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-lg font-extrabold tracking-tight text-foreground sm:text-xl">
              Velnoxa
            </span>
            <span className="text-[10px] font-medium text-primary sm:text-[11px]">
              Velnoxa - Cake &amp; Decoration Hub
            </span>
          </span>
        </Link>

        <div className="relative hidden flex-1 md:block" ref={searchRef}>
          <form onSubmit={submitSearch} className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setShowSuggestions(true)
              }}
              onFocus={() => setShowSuggestions(true)}
              placeholder="Search cakes, biscuits, namkeen, chocolate, decoration..."
              className="w-full rounded-full border border-border bg-card py-2.5 pl-10 pr-4 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-primary transition"
            />
          </form>

          {showSuggestions && query.trim().length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-card border border-border rounded-xl shadow-xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200">
              {suggestions.length > 0 ? (
                <div className="flex flex-col">
                  {suggestions.map((p) => {
                    const label = p.name || p.title || 'Product'
                    return (
                      <Link
                        key={p.id}
                        href={`/product/${p.id}`}
                        onClick={() => {
                          setQuery('')
                          setShowSuggestions(false)
                        }}
                        className="flex items-center gap-3 p-3 hover:bg-muted/50 transition border-b border-border last:border-0"
                      >
                        <img
                          src={p.image || '/placeholder.svg'}
                          alt={label}
                          className="size-10 rounded-md object-cover bg-secondary"
                        />
                        <div>
                          <p className="text-sm font-semibold text-foreground line-clamp-1">{label}</p>
                          <p className="text-xs text-primary capitalize">{p.category}</p>
                        </div>
                      </Link>
                    )
                  })}
                  <button
                    onClick={submitSearch}
                    className="p-3 text-xs font-bold text-center text-primary bg-primary/5 hover:bg-primary/10 transition"
                  >
                    View all results for &quot;{query}&quot;
                  </button>
                </div>
              ) : (
                <div className="p-4 text-sm text-center text-muted-foreground">
                  No products found for &quot;{query}&quot;
                </div>
              )}
            </div>
          )}
        </div>

        <nav className="ml-auto flex items-center gap-1 sm:gap-2">
          <HeaderIcon href="/" label="Home" className="hidden md:flex">
            <Home className="size-5" />
          </HeaderIcon>
          <HeaderIcon href="/wishlist" label="Wishlist" count={wishlist.length}>
            <Heart className="size-5" />
          </HeaderIcon>
          <HeaderIcon href="/orders" label="Orders" className="hidden sm:flex">
            <Package className="size-5" />
          </HeaderIcon>
          <HeaderIcon href="/cart" label="Cart" count={cartCount}>
            <ShoppingCart className="size-5" />
          </HeaderIcon>
          <HeaderIcon href="/profile" label="Profile" className="hidden md:flex">
            <User className="size-5" />
          </HeaderIcon>
        </nav>
      </div>

      <div className="hidden border-t border-border md:block">
        <div className="mx-auto flex max-w-7xl items-center gap-6 overflow-x-auto px-4 py-2 text-sm">
          {categories.map((c) => (
            <Link
              key={c.slug}
              href={`/category/${c.slug}`}
              className="whitespace-nowrap font-medium text-muted-foreground transition hover:text-primary"
            >
              {c.name}
            </Link>
          ))}
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-border md:hidden animate-in slide-in-from-top-2">
          <div className="relative p-4">
            <form onSubmit={submitSearch} className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search cakes, biscuits, namkeen, decor..."
                className="w-full rounded-full border border-border bg-card py-2.5 pl-10 pr-4 text-sm text-foreground outline-none focus:border-primary"
              />
            </form>

            {query.trim().length > 0 && (
              <div className="mt-2 bg-card border border-border rounded-xl shadow-lg overflow-hidden">
                {suggestions.length > 0 ? (
                  suggestions.map((p) => {
                    const label = p.name || p.title || 'Product'
                    return (
                      <Link
                        key={p.id}
                        href={`/product/${p.id}`}
                        onClick={() => {
                          setQuery('')
                          setMobileOpen(false)
                        }}
                        className="flex items-center gap-3 p-3 border-b border-border last:border-0"
                      >
                        <img
                          src={p.image || '/placeholder.svg'}
                          alt={label}
                          className="size-8 rounded object-cover"
                        />
                        <p className="text-sm font-medium line-clamp-1">{label}</p>
                      </Link>
                    )
                  })
                ) : (
                  <p className="p-3 text-xs text-muted-foreground text-center">
                    No results found for &quot;{query}&quot;
                  </p>
                )}
              </div>
            )}
          </div>
          <div className="grid grid-cols-2 gap-1 px-2 pb-4">
            {categories.map((c) => (
              <Link
                key={c.slug}
                href={`/category/${c.slug}`}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm text-foreground hover:bg-card"
              >
                {c.name}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  )
}

function HeaderIcon({
  href,
  label,
  count,
  className,
  children,
}: {
  href: string
  label: string
  count?: number
  className?: string
  children: React.ReactNode
}) {
  return (
    <Link
      href={href}
      aria-label={label}
      className={cn(
        'relative flex size-10 items-center justify-center rounded-full text-foreground transition hover:bg-card hover:text-primary',
        className,
      )}
    >
      {children}
      {count !== undefined && count > 0 && (
        <span
          className={cn(
            'absolute -right-0.5 -top-0.5 flex min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[11px] font-bold text-primary-foreground',
          )}
        >
          {count}
        </span>
      )}
    </Link>
  )
}