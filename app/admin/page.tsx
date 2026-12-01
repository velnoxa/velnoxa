'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  LayoutDashboard,
  PlusCircle,
  Boxes,
  Trash2,
  ArrowLeft,
  ClipboardList,
  Settings,
  Phone,
  MapPin,
  Navigation,
  RefreshCw,
} from 'lucide-react'
import { formatPrice, products as defaultProducts } from '@/lib/data'
import { SHOP_INFO } from '@/lib/delivery'
import type { OrderRecord, OrderStatus, ShopSettings } from '@/lib/server-store'

type Category = 'Cakes' | 'Biscuits' | 'Namkeen' | 'Chocolate' | 'Decoration Items'

const CATEGORIES: Category[] = ['Cakes', 'Biscuits', 'Namkeen', 'Chocolate', 'Decoration Items']
const ORDER_STATUSES: OrderStatus[] = [
  'Order Received',
  'Preparing / Baking',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
]

type AdminProduct = {
  id: string
  _id?: string
  title?: string
  name?: string
  price: number
  originalPrice?: number
  mrp?: number
  stock?: number
  category: string
  image: string
  rating: number
}

type AdminTab = 'dashboard' | 'orders' | 'add-product' | 'inventory' | 'settings'

export default function AdminPage() {
  const [authChecking, setAuthChecking] = useState(true)
  const [authenticated, setAuthenticated] = useState(false)
  const [loginUser, setLoginUser] = useState('')
  const [loginPass, setLoginPass] = useState('')
  const [loginError, setLoginError] = useState('')
  const [loggingIn, setLoggingIn] = useState(false)

  const [activeTab, setActiveTab] = useState<AdminTab>('orders')
  const [orderFilter, setOrderFilter] = useState<'all' | 'active' | 'delivered' | 'cancelled'>('all')
  const [products, setProducts] = useState<AdminProduct[]>([])
  const [orders, setOrders] = useState<OrderRecord[]>([])
  const [settings, setSettings] = useState<ShopSettings>({
    shopLat: SHOP_INFO.defaultLat,
    shopLng: SHOP_INFO.defaultLng,
    upiId: SHOP_INFO.defaultUpiId,
    whatsappNumber: SHOP_INFO.defaultWhatsapp,
    shopAddress: SHOP_INFO.address,
  })
  const [savingSettings, setSavingSettings] = useState(false)

  // Add Product Form States
  const [title, setTitle] = useState('')
  const [price, setPrice] = useState('')
  const [origPrice, setOrigPrice] = useState('')
  const [category, setCategory] = useState<Category>('Cakes')
  const [stock, setStock] = useState('')
  const [imagePreview, setImagePreview] = useState<string>('')

  const fetchProducts = async () => {
    let custom: AdminProduct[] = []
    try {
      const local = localStorage.getItem('velnoxa_custom_products')
      if (local) custom = JSON.parse(local)
    } catch {}

    try {
      const res = await fetch('/api/products')
      const data = await res.json()
      if (Array.isArray(data) && data.length > 0) {
        setProducts([...custom, ...data])
        return
      }
    } catch {}

    setProducts([...custom, ...defaultProducts])
  }

  const fetchOrders = async () => {
    try {
      const res = await fetch('/api/orders')
      if (res.ok) {
        const data = await res.json()
        if (Array.isArray(data)) setOrders(data)
      }
    } catch {}
  }

  const fetchSettings = async () => {
    try {
      const res = await fetch('/api/settings')
      if (res.ok) {
        const data = await res.json()
        if (data?.shopLat) setSettings(data)
      }
    } catch {}
  }

  useEffect(() => {
    fetch('/api/admin/auth')
      .then((r) => (r.ok ? r.json() : { authenticated: false }))
      .then((data) => {
        if (data?.authenticated) {
          setAuthenticated(true)
          fetchProducts()
          fetchOrders()
          fetchSettings()
        }
      })
      .catch(() => {})
      .finally(() => setAuthChecking(false))
  }, [])

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoginError('')
    setLoggingIn(true)
    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: loginUser, password: loginPass }),
      })
      const data = await res.json()
      if (!res.ok) {
        setLoginError(data.error || 'Invalid username or password.')
        return
      }
      setAuthenticated(true)
      fetchProducts()
      fetchOrders()
      fetchSettings()
    } catch {
      setLoginError('Network error. Please try again.')
    } finally {
      setLoggingIn(false)
    }
  }

  const handleAdminLogout = async () => {
    await fetch('/api/admin/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'logout' }),
    }).catch(() => {})
    setAuthenticated(false)
    setLoginPass('')
  }

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) {
      alert('Please choose an image smaller than 2MB.')
      return
    }
    const reader = new FileReader()
    reader.onloadend = () => {
      setImagePreview(reader.result as string)
    }
    reader.readAsDataURL(file)
  }

  const handleSubmitProduct = async (e: React.FormEvent) => {
    e.preventDefault()

    const productData = {
      id: 'VLX-' + Math.floor(1000 + Math.random() * 9000),
      title,
      name: title,
      brand: 'Velnoxa',
      price: Number(price),
      originalPrice: Number(origPrice) || Number(price),
      mrp: Number(origPrice) || Number(price),
      stock: Number(stock) || 10,
      category,
      image: imagePreview || '/products/cake-truffle.svg',
      rating: 4.8,
      reviews: 1,
      description: `${title} from Velnoxa - Cake & Decoration Hub.`,
    }

    let savedToDb = false
    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(productData),
      })
      if (res.ok) savedToDb = true
    } catch {}

    if (!savedToDb) {
      try {
        const existing = JSON.parse(localStorage.getItem('velnoxa_custom_products') || '[]')
        localStorage.setItem(
          'velnoxa_custom_products',
          JSON.stringify([productData, ...existing]),
        )
      } catch {}
    }

    alert(
      savedToDb
        ? 'Product published to the database!'
        : 'Product added to your store catalog!',
    )

    setTitle('')
    setPrice('')
    setOrigPrice('')
    setStock('')
    setImagePreview('')
    fetchProducts()
    setActiveTab('inventory')
  }

  const handleDeleteProduct = (id: string) => {
    try {
      const existing = JSON.parse(localStorage.getItem('velnoxa_custom_products') || '[]')
      const updated = existing.filter((p: AdminProduct) => p.id !== id)
      localStorage.setItem('velnoxa_custom_products', JSON.stringify(updated))
      setProducts((prev) => prev.filter((p) => p.id !== id))
    } catch {}
  }

  const handleOrderStatusChange = async (orderId: string, status: OrderStatus) => {
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })
      if (res.ok) {
        const data = await res.json()
        setOrders((prev) => prev.map((o) => (o.id === orderId ? data.order : o)))
      }
    } catch {}
  }

  const handleMarkBalancePaid = async (orderId: string) => {
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ balancePaid: true }),
      })
      if (res.ok) {
        const data = await res.json()
        setOrders((prev) => prev.map((o) => (o.id === orderId ? data.order : o)))
      }
    } catch {}
  }

  const handleDetectShopGps = () => {
    if (!navigator.geolocation) {
      alert('GPS not supported in this browser.')
      return
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setSettings((prev) => ({
          ...prev,
          shopLat: Number(pos.coords.latitude.toFixed(6)),
          shopLng: Number(pos.coords.longitude.toFixed(6)),
        }))
      },
      () => alert('Could not get GPS permission. Please enter coordinates manually.'),
      { enableHighAccuracy: true },
    )
  }

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault()
    setSavingSettings(true)
    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      })
      if (res.ok) {
        alert('Shop & 10 km delivery settings saved!')
      }
    } catch {
      alert('Failed to save settings.')
    } finally {
      setSavingSettings(false)
    }
  }

  const totalRevenue = orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + o.total, 0)
  const pendingCount = orders.filter(
    (o) => o.status !== 'Delivered' && o.status !== 'Cancelled',
  ).length

  if (authChecking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0b0b0b] text-sm text-gray-400">
        Checking Admin Session...
      </div>
    )
  }

  if (!authenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0b0b0b] px-4 font-sans text-gray-200">
        <div className="w-full max-w-md rounded-2xl border border-gray-800 bg-black p-6 shadow-2xl sm:p-8">
          <div className="mb-6 flex items-center gap-3">
            <img src="/icon.svg" alt="Velnoxa Logo" className="size-10 rounded-lg" />
            <div>
              <h1 className="text-xl font-bold text-white">
                VELNOXA <span className="text-pink-600">ADMIN</span>
              </h1>
              <p className="text-xs text-gray-400">Velnoxa - Cake &amp; Decoration Hub</p>
            </div>
          </div>

          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-gray-400">Username</label>
              <input
                type="text"
                required
                value={loginUser}
                onChange={(e) => setLoginUser(e.target.value)}
                placeholder="Admin username"
                className="w-full rounded-xl border border-gray-800 bg-gray-900 px-4 py-3 text-sm text-white outline-none focus:border-pink-600"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-gray-400">Password</label>
              <input
                type="password"
                required
                value={loginPass}
                onChange={(e) => setLoginPass(e.target.value)}
                placeholder="Admin password"
                className="w-full rounded-xl border border-gray-800 bg-gray-900 px-4 py-3 text-sm text-white outline-none focus:border-pink-600"
              />
            </div>

            {loginError && (
              <p className="rounded-lg border border-red-500/30 bg-red-500/10 p-2.5 text-xs font-medium text-red-400">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full rounded-xl bg-pink-600 py-3 text-sm font-bold text-white transition hover:bg-pink-500 disabled:opacity-60"
            >
              {loggingIn ? 'Signing in...' : 'Sign In to Admin Hub'}
            </button>

            <Link
              href="/"
              className="block pt-2 text-center text-xs text-gray-400 hover:text-white"
            >
              ← Back to Store
            </Link>
          </form>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen bg-[#0b0b0b] font-sans text-gray-200">
      <aside className="hidden w-64 flex-col border-r border-gray-800 bg-black md:flex">
        <div className="border-b border-gray-800 p-6">
          <h1 className="text-xl font-bold tracking-wider text-white">
            VELNOXA <span className="text-pink-600">HUB</span>
          </h1>
          <p className="mt-1 text-xs text-gray-400">Velnoxa - Cake &amp; Decoration Hub</p>
          <p className="mt-1 text-[11px] text-gray-500">Bhilwal, Barabanki (10 km)</p>
        </div>
        <nav className="flex-1 space-y-1.5 p-4">
          <button
            onClick={() => setActiveTab('orders')}
            className={`flex w-full items-center justify-between rounded-lg px-4 py-3 transition-colors ${activeTab === 'orders' ? 'bg-pink-600/10 text-pink-500' : 'text-gray-400 hover:bg-gray-900'}`}
          >
            <span className="flex items-center gap-3">
              <ClipboardList size={20} /> Live Orders
            </span>
            {pendingCount > 0 && (
              <span className="rounded-full bg-pink-600 px-2 py-0.5 text-xs font-bold text-white">
                {pendingCount}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 transition-colors ${activeTab === 'dashboard' ? 'bg-pink-600/10 text-pink-500' : 'text-gray-400 hover:bg-gray-900'}`}
          >
            <LayoutDashboard size={20} /> Dashboard
          </button>
          <button
            onClick={() => setActiveTab('add-product')}
            className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 transition-colors ${activeTab === 'add-product' ? 'bg-pink-600/10 text-pink-500' : 'text-gray-400 hover:bg-gray-900'}`}
          >
            <PlusCircle size={20} /> Add Product
          </button>
          <button
            onClick={() => setActiveTab('inventory')}
            className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 transition-colors ${activeTab === 'inventory' ? 'bg-pink-600/10 text-pink-500' : 'text-gray-400 hover:bg-gray-900'}`}
          >
            <Boxes size={20} /> Inventory
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 transition-colors ${activeTab === 'settings' ? 'bg-pink-600/10 text-pink-500' : 'text-gray-400 hover:bg-gray-900'}`}
          >
            <Settings size={20} /> Shop &amp; 10km Setup
          </button>
          <Link
            href="/"
            className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-gray-400 transition-colors hover:bg-gray-900"
          >
            <ArrowLeft size={20} /> Back to Store
          </Link>
        </nav>
      </aside>

      <main className="flex h-screen flex-1 flex-col overflow-y-auto">
        <header className="flex items-center justify-between border-b border-gray-800 bg-black/50 px-5 py-4 sm:px-8">
          <h2 className="text-xl font-semibold capitalize text-white">
            {activeTab.replace('-', ' ')}
          </h2>
          <div className="flex items-center gap-3">
            <button
              onClick={fetchOrders}
              className="flex items-center gap-1.5 rounded-lg border border-gray-700 px-3 py-1.5 text-xs font-semibold text-gray-300 hover:border-pink-500"
            >
              <RefreshCw size={13} /> Refresh
            </button>
            <button
              onClick={handleAdminLogout}
              className="rounded-lg border border-red-500/40 px-3 py-1.5 text-xs font-semibold text-red-400 hover:bg-red-500/10"
            >
              Logout
            </button>
            <Link href="/" className="text-xs font-semibold text-pink-500 md:hidden">
              Store
            </Link>
          </div>
        </header>

        <div className="flex overflow-x-auto border-b border-gray-800 bg-black text-xs font-medium text-gray-400 md:hidden">
          {(['orders', 'dashboard', 'add-product', 'inventory', 'settings'] as AdminTab[]).map(
            (tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`whitespace-nowrap border-b-2 px-4 py-3 text-center capitalize ${activeTab === tab ? 'border-pink-600 text-pink-500' : 'border-transparent'}`}
              >
                {tab.replace('-', ' ')}
              </button>
            ),
          )}
        </div>

        <div className="p-4 md:p-8">
          {activeTab === 'orders' && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    ['all', `All (${orders.length})`],
                    ['active', `Active (${pendingCount})`],
                    [
                      'delivered',
                      `Delivered (${orders.filter((o) => o.status === 'Delivered').length})`,
                    ],
                    [
                      'cancelled',
                      `Cancelled (${orders.filter((o) => o.status === 'Cancelled').length})`,
                    ],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    onClick={() => setOrderFilter(key)}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                      orderFilter === key
                        ? 'border-pink-600 bg-pink-600 text-white'
                        : 'border-gray-800 bg-black text-gray-300 hover:border-pink-600/50'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {(() => {
                const visibleOrders = orders.filter((o) => {
                  if (orderFilter === 'active') {
                    return o.status !== 'Delivered' && o.status !== 'Cancelled'
                  }
                  if (orderFilter === 'delivered') return o.status === 'Delivered'
                  if (orderFilter === 'cancelled') return o.status === 'Cancelled'
                  return true
                })

                if (visibleOrders.length === 0) {
                  return (
                    <div className="rounded-xl border border-gray-800 bg-black p-12 text-center">
                      <ClipboardList className="mx-auto mb-3 text-gray-600" size={40} />
                      <p className="text-base font-semibold text-white">No orders in this view</p>
                      <p className="mt-1 text-sm text-gray-400">
                        When customers book cakes or party items from Checkout, orders will appear
                        here immediately.
                      </p>
                    </div>
                  )
                }

                return visibleOrders.map((order) => (
                  <div
                    key={order.id}
                    className="rounded-xl border border-gray-800 bg-black p-4 sm:p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-gray-800 pb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-base font-bold text-white">#{order.id}</span>
                          <span className="rounded-full bg-gray-800 px-2.5 py-0.5 text-xs text-gray-300">
                            {order.isPickup ? 'Self-Pickup' : `${order.distanceKm} km delivery`}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-gray-400">
                          {order.date} · Slot: <strong className="text-gray-200">{order.deliverySlot}</strong>
                        </p>
                      </div>

                      <select
                        value={order.status}
                        onChange={(e) =>
                          handleOrderStatusChange(order.id, e.target.value as OrderStatus)
                        }
                        className="rounded-lg border border-gray-700 bg-gray-900 px-3 py-1.5 text-xs font-semibold text-white outline-none focus:border-pink-500"
                      >
                        {ORDER_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2">
                      <div className="space-y-1.5 text-xs text-gray-300">
                        <p className="font-semibold text-white">
                          Customer: {order.customerName}
                        </p>
                        <p className="flex items-center gap-2">
                          <Phone size={13} className="text-pink-500" />
                          <a href={`tel:${order.phone}`} className="underline hover:text-pink-400">
                            {order.phone}
                          </a>
                          <a
                            href={`https://wa.me/91${order.phone.replace(/\D/g, '').slice(-10)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded bg-emerald-600/20 px-2 py-0.5 text-[11px] font-semibold text-emerald-400"
                          >
                            WhatsApp
                          </a>
                        </p>
                        <p className="flex items-start gap-2 text-gray-400">
                          <MapPin size={13} className="mt-0.5 shrink-0 text-pink-500" />
                          <span>
                            {order.address}
                            {order.pincode ? ` (${order.pincode})` : ''}
                          </span>
                        </p>
                        {order.customerLat && order.customerLng && (
                          <a
                            href={`https://maps.google.com/?q=${order.customerLat},${order.customerLng}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-pink-400 hover:underline"
                          >
                            <Navigation size={12} /> Open Customer Pin in Google Maps
                          </a>
                        )}
                        {order.cakeNote && (
                          <p className="rounded bg-pink-600/10 p-2 text-pink-300">
                            Note: {order.cakeNote}
                          </p>
                        )}
                      </div>

                      <div className="space-y-2 text-xs">
                        <div className="rounded-lg border border-gray-800 bg-gray-950 p-3 space-y-1">
                          {order.items.map((item, idx) => (
                            <div key={idx} className="flex justify-between gap-2 text-gray-300">
                              <div>
                                <span>
                                  {item.name} × {item.qty}
                                </span>
                                {(item.variantLabel || item.cakeMessage) && (
                                  <p className="text-[11px] text-pink-300">
                                    {[item.variantLabel, item.cakeMessage ? `"${item.cakeMessage}"` : null]
                                      .filter(Boolean)
                                      .join(' · ')}
                                  </p>
                                )}
                              </div>
                              <span className="shrink-0">{formatPrice(item.price * item.qty)}</span>
                            </div>
                          ))}
                          <div className="flex justify-between border-t border-gray-800 pt-1 text-gray-400">
                            <span>Delivery Charge</span>
                            <span>{order.deliveryFee === 0 ? 'FREE' : formatPrice(order.deliveryFee)}</span>
                          </div>
                          <div className="flex justify-between font-bold text-white">
                            <span>Order Total</span>
                            <span>{formatPrice(order.total)}</span>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-gray-800 bg-gray-900/60 p-2.5">
                          <div>
                            <span className="text-gray-400">
                              Paid ({order.paymentMode === 'half' ? '50% Half' : '100% Full'}):{' '}
                            </span>
                            <strong className="text-emerald-400">{formatPrice(order.payNow)}</strong>
                            {order.upiRef && (
                              <span className="ml-2 text-gray-400">UTR: {order.upiRef}</span>
                            )}
                            <div className="text-gray-300">
                              Due on Delivery:{' '}
                              <strong>
                                {order.balancePaid ? '₹0 (Settled)' : formatPrice(order.dueOnDelivery)}
                              </strong>
                            </div>
                          </div>
                          {!order.balancePaid && order.dueOnDelivery > 0 && (
                            <button
                              onClick={() => handleMarkBalancePaid(order.id)}
                              className="rounded-lg bg-emerald-600 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-500"
                            >
                              Mark Balance Paid
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              })()}
            </div>
          )}

          {activeTab === 'dashboard' && (
            <div className="grid max-w-4xl grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl border border-gray-800 bg-black p-5">
                <p className="text-xs text-gray-400">Active Orders</p>
                <h3 className="mt-1 text-3xl font-bold text-pink-500">{pendingCount}</h3>
              </div>
              <div className="rounded-xl border border-gray-800 bg-black p-5">
                <p className="text-xs text-gray-400">Total Orders</p>
                <h3 className="mt-1 text-3xl font-bold text-white">{orders.length}</h3>
              </div>
              <div className="rounded-xl border border-gray-800 bg-black p-5">
                <p className="text-xs text-gray-400">Total Revenue</p>
                <h3 className="mt-1 text-3xl font-bold text-emerald-400">
                  {formatPrice(totalRevenue)}
                </h3>
              </div>
              <div className="rounded-xl border border-gray-800 bg-black p-5">
                <p className="text-xs text-gray-400">Store Products</p>
                <h3 className="mt-1 text-3xl font-bold text-white">{products.length}</h3>
              </div>
            </div>
          )}

          {activeTab === 'add-product' && (
            <div className="max-w-3xl rounded-xl border border-gray-800 bg-black p-5 md:p-8">
              <form className="space-y-6" onSubmit={handleSubmitProduct}>
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <div className="md:col-span-2">
                    <label className="mb-2 block text-sm font-medium text-gray-400">
                      Product Title
                    </label>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g. Belgian Chocolate Truffle Cake (500g)"
                      className="w-full rounded-lg border border-gray-800 bg-gray-900 px-4 py-3 text-white outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-400">
                      Price (₹)
                    </label>
                    <input
                      type="number"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      className="w-full rounded-lg border border-gray-800 bg-gray-900 px-4 py-3 text-white outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-400">
                      MRP / Original Price (₹)
                    </label>
                    <input
                      type="number"
                      value={origPrice}
                      onChange={(e) => setOrigPrice(e.target.value)}
                      className="w-full rounded-lg border border-gray-800 bg-gray-900 px-4 py-3 text-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-400">Category</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as Category)}
                      className="w-full rounded-lg border border-gray-800 bg-gray-900 px-4 py-3 text-white outline-none"
                    >
                      {CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-400">
                      Stock Quantity
                    </label>
                    <input
                      type="number"
                      value={stock}
                      onChange={(e) => setStock(e.target.value)}
                      className="w-full rounded-lg border border-gray-800 bg-gray-900 px-4 py-3 text-white outline-none"
                      required
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="mb-2 block text-sm font-medium text-gray-400">
                      Product Image
                    </label>
                    <div className="flex items-center gap-4">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="w-full cursor-pointer text-xs text-gray-400"
                      />
                      {imagePreview && (
                        <img src={imagePreview} alt="Preview" className="h-14 w-14 rounded object-cover" />
                      )}
                    </div>
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full rounded-lg bg-pink-600 py-3 font-bold text-white"
                >
                  Publish Product
                </button>
              </form>
            </div>
          )}

          {activeTab === 'inventory' && (
            <div className="overflow-x-auto rounded-xl border border-gray-800 bg-black">
              <table className="w-full text-left text-sm text-gray-400">
                <thead className="border-b border-gray-800 text-xs uppercase text-gray-500">
                  <tr>
                    <th className="px-4 py-3">Image</th>
                    <th className="px-4 py-3">Product</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Price</th>
                    <th className="px-4 py-3">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800">
                  {products.map((product) => (
                    <tr key={product.id} className="hover:bg-gray-900/50">
                      <td className="px-4 py-3">
                        <img
                          src={product.image || '/placeholder.svg'}
                          alt={product.name || product.title || 'Product'}
                          className="h-10 w-10 rounded object-cover"
                        />
                      </td>
                      <td className="px-4 py-3 font-medium text-white">
                        {product.name || product.title}
                      </td>
                      <td className="px-4 py-3 capitalize">{product.category}</td>
                      <td className="px-4 py-3">₹{product.price}</td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => handleDeleteProduct(product.id)}
                          aria-label="Delete product"
                          className="p-1 text-red-400 hover:text-red-300"
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="max-w-2xl rounded-xl border border-gray-800 bg-black p-5 md:p-8">
              <h3 className="mb-1 text-lg font-bold text-white">
                Shop Location, 10 km Radius &amp; Payment Settings
              </h3>
              <p className="mb-6 text-xs text-gray-400">
                Set your exact shop GPS pin at Modhu Ka Purva Mod, Makanpur, Bhilwal, Barabanki,
                plus your UPI ID &amp; WhatsApp number.
              </p>

              <form onSubmit={handleSaveSettings} className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-gray-400">
                    Shop Address
                  </label>
                  <input
                    type="text"
                    value={settings.shopAddress}
                    onChange={(e) =>
                      setSettings((prev) => ({ ...prev, shopAddress: e.target.value }))
                    }
                    className="w-full rounded-lg border border-gray-800 bg-gray-900 px-4 py-2.5 text-sm text-white outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-gray-400">
                      Shop Latitude
                    </label>
                    <input
                      type="number"
                      step="any"
                      value={settings.shopLat}
                      onChange={(e) =>
                        setSettings((prev) => ({ ...prev, shopLat: Number(e.target.value) }))
                      }
                      className="w-full rounded-lg border border-gray-800 bg-gray-900 px-4 py-2.5 text-sm text-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-gray-400">
                      Shop Longitude
                    </label>
                    <input
                      type="number"
                      step="any"
                      value={settings.shopLng}
                      onChange={(e) =>
                        setSettings((prev) => ({ ...prev, shopLng: Number(e.target.value) }))
                      }
                      className="w-full rounded-lg border border-gray-800 bg-gray-900 px-4 py-2.5 text-sm text-white outline-none"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleDetectShopGps}
                  className="inline-flex items-center gap-2 rounded-lg border border-pink-600/50 bg-pink-600/10 px-4 py-2 text-xs font-bold text-pink-400 hover:bg-pink-600/20"
                >
                  <Navigation size={14} /> Use My Current Shop GPS Pin
                </button>

                <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-gray-400">
                      Shop UPI ID (for 50% / 100% Pay)
                    </label>
                    <input
                      type="text"
                      value={settings.upiId}
                      onChange={(e) =>
                        setSettings((prev) => ({ ...prev, upiId: e.target.value }))
                      }
                      placeholder="yourshop@okaxis"
                      className="w-full rounded-lg border border-gray-800 bg-gray-900 px-4 py-2.5 text-sm text-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-gray-400">
                      Shop WhatsApp Number (with 91)
                    </label>
                    <input
                      type="text"
                      value={settings.whatsappNumber}
                      onChange={(e) =>
                        setSettings((prev) => ({ ...prev, whatsappNumber: e.target.value }))
                      }
                      placeholder="919876543210"
                      className="w-full rounded-lg border border-gray-800 bg-gray-900 px-4 py-2.5 text-sm text-white outline-none"
                    />
                  </div>
                </div>

                <div className="rounded-lg border border-gray-800 bg-gray-900/50 p-3 text-xs text-gray-400">
                  <strong className="text-white">Active Delivery Slabs:</strong> 0–3 km Free (min ₹199)
                  · 3–5 km ₹29 · 5–8 km ₹39 · 8–10 km ₹49 · Max 10 km
                </div>

                <button
                  type="submit"
                  disabled={savingSettings}
                  className="w-full rounded-lg bg-pink-600 py-3 text-sm font-bold text-white hover:bg-pink-500"
                >
                  {savingSettings ? 'Saving...' : 'Save Shop & Delivery Settings'}
                </button>
              </form>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}