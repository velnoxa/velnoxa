'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  Package,
  Heart,
  ShoppingCart,
  MapPin,
  CreditCard,
  LogOut,
  ChevronRight,
  LogIn,
} from 'lucide-react'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { useStore } from '@/components/store-provider'
import { SHOP_INFO } from '@/lib/delivery'

export default function ProfilePage() {
  const { orders, wishlist, cartCount } = useStore()
  const [userName, setUserName] = useState('Guest Customer')
  const [userPhone, setUserPhone] = useState('')
  const [loggedIn, setLoggedIn] = useState(false)

  useEffect(() => {
    try {
      const isLog = localStorage.getItem('velnoxa_user_login') === 'true'
      const n = localStorage.getItem('velnoxa_user_name')
      const p = localStorage.getItem('velnoxa_user_phone')
      setLoggedIn(isLog)
      if (n) setUserName(n)
      if (p) setUserPhone(p)
    } catch {}
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('velnoxa_user_login')
    setLoggedIn(false)
    setUserName('Guest Customer')
    setUserPhone('')
  }

  const initials = userName
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  const stats = [
    { label: 'Orders', value: orders.length, href: '/orders', icon: Package },
    { label: 'Wishlist', value: wishlist.length, href: '/wishlist', icon: Heart },
    { label: 'Cart', value: cartCount, href: '/cart', icon: ShoppingCart },
  ]

  const menu = [
    { label: 'My Orders', sub: 'Track live baking & delivery status', href: '/orders', icon: Package },
    { label: '10 km Delivery Zone', sub: SHOP_INFO.shortAddress, href: '/checkout', icon: MapPin },
    { label: '50% Advance / Full Pay', sub: 'Flexible UPI & Card payment', href: '/checkout', icon: CreditCard },
  ]

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-4xl px-4 py-6">
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-border bg-card p-6 sm:flex-row">
          <div className="flex size-20 items-center justify-center rounded-full bg-primary text-2xl font-bold text-primary-foreground">
            {initials || 'VX'}
          </div>
          <div className="flex-1 text-center sm:text-left">
            <h1 className="text-2xl font-bold text-foreground">{userName}</h1>
            <p className="text-sm text-muted-foreground">
              {userPhone ? `+91 ${userPhone} · ` : ''}Bhilwal, Barabanki (10 km Zone)
            </p>
          </div>
          {!loggedIn && (
            <Link
              href="/login"
              className="flex items-center gap-2 rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground"
            >
              <LogIn className="size-4" /> Login / Sign Up
            </Link>
          )}
        </div>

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

        <div className="mt-4 rounded-2xl border border-border bg-card p-5">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <MapPin className="size-4 text-primary" /> Store Pickup &amp; Dispatch Hub
          </h2>
          <p className="mt-2 text-sm text-foreground">{SHOP_INFO.name}</p>
          <p className="text-sm text-muted-foreground">{SHOP_INFO.address}</p>
        </div>

        {loggedIn && (
          <button
            onClick={handleLogout}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-destructive/40 py-3 text-sm font-semibold text-destructive transition hover:bg-destructive/10"
          >
            <LogOut className="size-4" /> Log out
          </button>
        )}
      </main>
      <SiteFooter />
    </div>
  )
}
