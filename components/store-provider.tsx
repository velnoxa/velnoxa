'use client'

import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { products, type Product } from '@/lib/data'

type CartItem = { id: string; qty: number }

type Order = {
  id: string
  date: string
  total: number
  status: 'Delivered' | 'Shipped' | 'Processing'
  items: { id: string; qty: number }[]
}

type StoreContextType = {
  cart: CartItem[]
  wishlist: string[]
  orders: Order[]
  addToCart: (id: string, qty?: number) => void
  removeFromCart: (id: string) => void
  setQty: (id: string, qty: number) => void
  toggleWishlist: (id: string) => void
  isWishlisted: (id: string) => boolean
  placeOrder: () => void
  cartCount: number
  cartTotal: number
}

const StoreContext = createContext<StoreContextType | null>(null)

const seedOrders: Order[] = [
  {
    id: 'VLX-100238',
    date: 'Jun 28, 2026',
    total: 4999,
    status: 'Delivered',
    items: [{ id: 'p1', qty: 1 }],
  },
  {
    id: 'VLX-100194',
    date: 'Jun 12, 2026',
    total: 3298,
    status: 'Shipped',
    items: [
      { id: 'p6', qty: 2 },
      { id: 'p8', qty: 1 },
    ],
  },
]

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([])
  const [wishlist, setWishlist] = useState<string[]>([])
  const [orders, setOrders] = useState<Order[]>(seedOrders)
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    try {
      const c = localStorage.getItem('velnoxa-cart')
      const w = localStorage.getItem('velnoxa-wishlist')
      if (c) setCart(JSON.parse(c))
      if (w) setWishlist(JSON.parse(w))
    } catch {}
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (hydrated) localStorage.setItem('velnoxa-cart', JSON.stringify(cart))
  }, [cart, hydrated])

  useEffect(() => {
    if (hydrated) localStorage.setItem('velnoxa-wishlist', JSON.stringify(wishlist))
  }, [wishlist, hydrated])

  function addToCart(id: string, qty = 1) {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === id)
      if (existing) return prev.map((i) => (i.id === id ? { ...i, qty: i.qty + qty } : i))
      return [...prev, { id, qty }]
    })
  }

  function removeFromCart(id: string) {
    setCart((prev) => prev.filter((i) => i.id !== id))
  }

  function setQty(id: string, qty: number) {
    if (qty < 1) return removeFromCart(id)
    setCart((prev) => prev.map((i) => (i.id === id ? { ...i, qty } : i)))
  }

  function toggleWishlist(id: string) {
    setWishlist((prev) => (prev.includes(id) ? prev.filter((w) => w !== id) : [...prev, id]))
  }

  const isWishlisted = (id: string) => wishlist.includes(id)

  const productMap = useMemo(() => {
    const map: Record<string, Product> = {}
    products.forEach((p) => (map[p.id] = p))
    return map
  }, [])

  const cartCount = cart.reduce((sum, i) => sum + i.qty, 0)
  const cartTotal = cart.reduce((sum, i) => sum + (productMap[i.id]?.price ?? 0) * i.qty, 0)

  function placeOrder() {
    if (cart.length === 0) return
    const newOrder: Order = {
      id: 'VLX-' + Math.floor(100000 + Math.random() * 900000),
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      total: cartTotal,
      status: 'Processing',
      items: cart.map((i) => ({ id: i.id, qty: i.qty })),
    }
    setOrders((prev) => [newOrder, ...prev])
    setCart([])
  }

  const value: StoreContextType = {
    cart,
    wishlist,
    orders,
    addToCart,
    removeFromCart,
    setQty,
    toggleWishlist,
    isWishlisted,
    placeOrder,
    cartCount,
    cartTotal,
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used within StoreProvider')
  return ctx
}
