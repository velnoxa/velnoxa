'use client'

import Link from 'next/link'
import {
  Package,
  Heart,
  ShoppingCart,
  MapPin,
  CreditCard,
  Bell,
  Settings,
  LogOut,
  ChevronRight,
  Pencil,
} from 'lucide-react'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { useStore } from '@/components/store-provider'

export default function ProfilePage() {
  const { orders, wishlist, cartCount } = useStore()

  const stats = [
    { label: 'Orders', value: orders.length, href: '/orders', icon: Package },
    { label: 'Wishlist', value: wishlist.length, href: '/wishlist', icon: Heart },
    { label: 'Cart', value: cartCount, href: '/cart', icon: ShoppingCart },
  ]

  const menu = [
    { label: 'My Orders', sub: 'Track, return or buy again', href: '/orders', icon: Package },
    { label: 'Saved Addresses', sub: 'Manage delivery addresses', href: '/profile', icon: MapPin },
    { label: 'Payment Methods', sub: 'Cards, UPI and wallets', href: '/profile', icon: CreditCard },
    { label: 'Notifications', sub: 'Deals and order updates', href: '/profile', icon: Bell },
    { label: 'Account Settings', sub: 'Password and preferences', href: '/profile', icon: Settings },
  ]

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-4xl px-4 py-6">
        {/* Profile header */}
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-border bg-card p-6 sm:flex-row sm:items-center">
          <div className="flex size-20 items-center justify-center rounded-full bg-primary text-2xl font-bold text-primary-foreground">
            JD
          </div>
          <div className="flex-1 text-center sm:text-left">
            <h1 className="text-2xl font-bold text-foreground">Jane Doe</h1>
            <p className="text-sm text-muted-foreground">jane.doe@example.com · +91 98765 43210</p>
          </div>
          <button className="flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-semibold text-foreground transition hover:border-primary">
            <Pencil className="size-4" /> Edit Profile
          </button>
        </div>

        {/* Stats */}
        <div className="mt-4 grid grid-cols-3 gap-3">
          {stats.map((s) => (
            <Link
              key={s.label}
              href={s.href}
              className="flex flex-col items-center gap-1 rounded-xl border border-border bg-card p-4 transition hover:border-primary"
            >
              <s.icon className="size-5 text-primary" />
              <span className="text-xl font-bold text-foreground">{s.value}</span>
              <span className="text-xs text-muted-foreground">{s.label}</span>
            </Link>
          ))}
        </div>

        {/* Menu */}
        <div className="mt-4 overflow-hidden rounded-2xl border border-border bg-card">
          {menu.map((m, i) => (
            <Link
              key={m.label}
              href={m.href}
              className={
                'flex items-center gap-4 p-4 transition hover:bg-secondary ' +
                (i !== menu.length - 1 ? 'border-b border-border' : '')
              }
            >
              <span className="flex size-10 items-center justify-center rounded-full bg-primary/12 text-primary">
                <m.icon className="size-5" />
              </span>
              <div className="flex-1">
                <p className="text-sm font-semibold text-foreground">{m.label}</p>
                <p className="text-xs text-muted-foreground">{m.sub}</p>
              </div>
              <ChevronRight className="size-5 text-muted-foreground" />
            </Link>
          ))}
        </div>

        {/* Address card */}
        <div className="mt-4 rounded-2xl border border-border bg-card p-5">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <MapPin className="size-4 text-primary" /> Default Address
            </h2>
            <button className="text-sm font-medium text-primary hover:underline">Change</button>
          </div>
          <p className="mt-3 text-sm text-foreground">Jane Doe</p>
          <p className="text-sm text-muted-foreground">
            42, Rosewood Apartments, MG Road, Bengaluru, Karnataka - 560001
          </p>
        </div>

        <Link
          href="/login"
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-destructive/40 py-3 text-sm font-semibold text-destructive transition hover:bg-destructive/10"
        >
          <LogOut className="size-4" /> Log out
        </Link>

        <p className="mt-4 text-center text-xs text-muted-foreground">
          Demo profile. Connect Neon to load real account data.
        </p>
      </main>
      <SiteFooter />
    </div>
  )
}
