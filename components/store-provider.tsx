'use client'

import Link from 'next/link'
import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { products as defaultProducts, type Product } from '@/lib/data'
import { Check } from 'lucide-react'

export type CartItemOptions = {
  unitPrice?: number
  variantLabel?: string
  cakeMessage?: string
}

export type CartItem = {
  cartKey: string
  id: string
  qty: number
  unitPrice?: number
  variantLabel?: string
  cakeMessage?: string
}

export type ClientOrder = {
  id: string
  date: string
  total: number
  payNow?: number
  dueOnDelivery?: number
  paymentMode?: 'half' | 'full'
  distanceKm?: number
  isPickup?: boolean
  deliverySlot?: string
  status: string
  items: {
    id: string
    name?: string
    price?: number
    qty: number
    image?: string
    variantLabel?: string
    cakeMessage?: string
  }[]
}

type StoreContextType = {
  cart: CartItem[]
  wishlist: string[]
  orders: ClientOrder[]
  allProducts: Product[]
  findProduct: (id: string) => Product | undefined
  addToCart: (id: string, qty?: number, options?: CartItemOptions) => void
  removeFromCart: (cartKeyOrId: string) => void
  setQty: (cartKeyOrId: string, qty: number) => void
  clearCart: () => void
  toggleWishlist: (id: string) => void
  isWishlisted: (id: string) => boolean
  recordOrder: (order: ClientOrder, clearCartAfter?: boolean) => void
  placeOrder: () => void
  cartCount: number
  cartTotal: number
}

const StoreContext = createContext<StoreContextType | null>(null)

function buildCartKey(id: string, options?: CartItemOptions) {
  return [id, options?.variantLabel || '', (options?.cakeMessage || '').trim()].join('|')
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([])
  const [wishlist, setWishlist] = useState<string[]>([])
  const [orders, setOrders] = useState<ClientOrder[]>([])
  const [customProducts, setCustomProducts] = useState<Product[]>([])
  const [hydrated, setHydrated] = useState(false)
  const [toast, setToast] = useState<{ text: string; showCartLink?: boolean } | null>(null)

  useEffect(() => {
    try {
      const c = localStorage.getItem('velnoxa-cart')
      const w = localStorage.getItem('velnoxa-wishlist')
      const o = localStorage.getItem('velnoxa-orders')
      const cp = localStorage.getItem('velnoxa_custom_products')
      if (c) {
        const parsed = JSON.parse(c)
        if (Array.isArray(parsed)) {
          setCart(
            parsed.map((item: any) => ({
              ...item,
              cartKey: item.cartKey || buildCartKey(item.id, item),
            })),
          )
        }
      }
      if (w) setWishlist(JSON.parse(w))
      if (o) setOrders(JSON.parse(o))
      if (cp) setCustomProducts(JSON.parse(cp))
    } catch {}
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (hydrated) localStorage.setItem('velnoxa-cart', JSON.stringify(cart))
  }, [cart, hydrated])

  useEffect(() => {
    if (hydrated) localStorage.setItem('velnoxa-wishlist', JSON.stringify(wishlist))
  }, [wishlist, hydrated])

  useEffect(() => {
    if (hydrated) localStorage.setItem('velnoxa-orders', JSON.stringify(orders))
  }, [orders, hydrated])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 2600)
    return () => clearTimeout(timer)
  }, [toast])

  const allProducts = useMemo(() => {
    const merged = [...customProducts, ...defaultProducts]
    const seen = new Set<string>()
    return merged.filter((p) => {
      if (!p?.id || seen.has(p.id)) return false
      seen.add(p.id)
      return true
    })
  }, [customProducts])

  const productMap = useMemo(() => {
    const map: Record<string, Product> = {}
    allProducts.forEach((p) => {
      map[p.id] = p
    })
    return map
  }, [allProducts])

  const findProduct = (id: string) => productMap[id]

  function addToCart(id: string, qty = 1, options?: CartItemOptions) {
    const cartKey = buildCartKey(id, options)
    setCart((prev) => {
      const existing = prev.find((i) => i.cartKey === cartKey)
      if (existing) {
        return prev.map((i) => (i.cartKey === cartKey ? { ...i, qty: i.qty + qty } : i))
      }
      return [
        ...prev,
        {
          cartKey,
          id,
          qty,
          unitPrice: options?.unitPrice,
          variantLabel: options?.variantLabel,
          cakeMessage: options?.cakeMessage?.trim() || undefined,
        },
      ]
    })
    const prodName = productMap[id]?.name || 'Item'
    setToast({ text: `Added ${prodName} to cart`, showCartLink: true })
  }

  function removeFromCart(cartKeyOrId: string) {
    setCart((prev) => prev.filter((i) => i.cartKey !== cartKeyOrId && i.id !== cartKeyOrId))
  }

  function setQty(cartKeyOrId: string, qty: number) {
    if (qty < 1) return removeFromCart(cartKeyOrId)
    setCart((prev) =>
      prev.map((i) =>
        i.cartKey === cartKeyOrId || i.id === cartKeyOrId ? { ...i, qty } : i,
      ),
    )
  }

  function clearCart() {
    setCart([])
  }

  function toggleWishlist(id: string) {
    setWishlist((prev) => {
      const exists = prev.includes(id)
      setToast({
        text: exists ? 'Removed from wishlist' : 'Saved to wishlist',
        showCartLink: false,
      })
      return exists ? prev.filter((w) => w !== id) : [...prev, id]
    })
  }

  const isWishlisted = (id: string) => wishlist.includes(id)

  const cartCount = cart.reduce((sum, i) => sum + i.qty, 0)
  const cartTotal = cart.reduce(
    (sum, i) => sum + (Number(i.unitPrice ?? productMap[i.id]?.price) || 0) * i.qty,
    0,
  )

  function recordOrder(order: ClientOrder, clearCartAfter = false) {
    setOrders((prev) => [order, ...prev.filter((o) => o.id !== order.id)])
    if (clearCartAfter) setCart([])
  }

  function placeOrder() {
    if (cart.length === 0) return
    const newOrder: ClientOrder = {
      id: 'VLX-' + Math.floor(100000 + Math.random() * 900000),
      date: new Date().toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
      total: cartTotal,
      status: 'Order Received',
      items: cart.map((i) => ({
        id: i.id,
        qty: i.qty,
        variantLabel: i.variantLabel,
        cakeMessage: i.cakeMessage,
      })),
    }
    setOrders((prev) => [newOrder, ...prev])
    setCart([])
  }

  const value: StoreContextType = {
    cart,
    wishlist,
    orders,
    allProducts,
    findProduct,
    addToCart,
    removeFromCart,
    setQty,
    clearCart,
    toggleWishlist,
    isWishlisted,
    recordOrder,
    placeOrder,
    cartCount,
    cartTotal,
  }

  return (
    <StoreContext.Provider value={value}>
      {children}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-1/2 z-[60] flex -translate-x-1/2 items-center gap-3 rounded-full border border-border bg-card px-4 py-2.5 text-xs font-semibold text-foreground shadow-xl md:bottom-6 sm:text-sm"
        >
          <span className="flex size-5 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
            <Check className="size-3.5" />
          </span>
          <span className="whitespace-nowrap">{toast.text}</span>
          {toast.showCartLink && (
            <Link
              href="/cart"
              onClick={() => setToast(null)}
              className="whitespace-nowrap rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground"
            >
              View Cart
            </Link>
          )}
        </div>
      )}
    </StoreContext.Provider>
  )
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used within StoreProvider')
  return ctx
}
