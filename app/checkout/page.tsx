'use client'

import React, { Suspense, useEffect, useMemo, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import {
  CreditCard,
  Truck,
  MapPin,
  CheckCircle,
  ShoppingBag,
  Navigation,
  Store,
  AlertTriangle,
  Smartphone,
  MessageCircle,
} from 'lucide-react'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { useStore } from '@/components/store-provider'
import { formatPrice } from '@/lib/data'
import {
  calculateDistanceKm,
  calculatePaymentSplit,
  getDeliveryQuote,
  LOCAL_AREAS,
  SHOP_INFO,
} from '@/lib/delivery'

type CheckoutItem = {
  id: string
  name: string
  price: number
  qty: number
  image?: string
  category?: string
  variantLabel?: string
  cakeMessage?: string
}

function CheckoutContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const mode = searchParams.get('mode')
  const { cart, findProduct, recordOrder } = useStore()

  const [items, setItems] = useState<CheckoutItem[]>([])
  const [loading, setLoading] = useState(true)
  const [isCartMode, setIsCartMode] = useState(false)

  // Shop live settings (lat/lng, UPI ID, WhatsApp)
  const [shopSettings, setShopSettings] = useState({
    shopLat: SHOP_INFO.defaultLat,
    shopLng: SHOP_INFO.defaultLng,
    upiId: SHOP_INFO.defaultUpiId,
    whatsappNumber: SHOP_INFO.defaultWhatsapp,
    shopAddress: SHOP_INFO.address,
  })

  // Customer & Delivery States
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [pincode, setPincode] = useState('225126')
  const [selectedAreaId, setSelectedAreaId] = useState('bhilwal-core')
  const [gpsStatus, setGpsStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [gpsMessage, setGpsMessage] = useState('')
  const [customerCoords, setCustomerCoords] = useState<{ lat: number; lng: number } | null>(null)
  const [gpsDistanceKm, setGpsDistanceKm] = useState<number | null>(null)
  const [deliverySlot, setDeliverySlot] = useState('Express (Within 2 Hours)')
  const [cakeNote, setCakeNote] = useState('')

  // Payment States (50% Half vs 100% Full)
  const [paymentMode, setPaymentMode] = useState<'half' | 'full'>('half')
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card'>('upi')
  const [upiRef, setUpiRef] = useState('')

  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [confirmedOrder, setConfirmedOrder] = useState<any>(null)

  useEffect(() => {
    fetch('/api/settings')
      .then((r) => (r.ok ? r.json() : null))
      .then((s) => {
        if (s && typeof s.shopLat === 'number') setShopSettings(s)
      })
      .catch(() => {})

    try {
      const savedName = localStorage.getItem('velnoxa_user_name')
      const savedPhone = localStorage.getItem('velnoxa_user_phone')
      if (savedName) setName(savedName)
      if (savedPhone) setPhone(savedPhone)
    } catch {}
  }, [])

  useEffect(() => {
    if (mode === 'cart') {
      const resolved = cart
        .map((c) => {
          const prod = findProduct(c.id)
          if (!prod) return null
          return {
            id: prod.id,
            name: prod.name,
            price: Number(c.unitPrice ?? prod.price) || 0,
            qty: c.qty,
            image: prod.image,
            category: prod.category,
            variantLabel: c.variantLabel,
            cakeMessage: c.cakeMessage,
          }
        })
        .filter(Boolean) as CheckoutItem[]
      setItems(resolved)
      setIsCartMode(true)
      setLoading(false)
      return
    }

    const buyItemRaw = localStorage.getItem('direct_buy_item')
    if (buyItemRaw) {
      try {
        const p = JSON.parse(buyItemRaw)
        setItems([
          {
            id: p.id,
            name: p.name || p.title || 'Velnoxa Item',
            price: Number(p.price) || 0,
            qty: Number(p.qty) || 1,
            image: p.image,
            category: p.category,
            variantLabel: p.variantLabel,
            cakeMessage: p.cakeMessage,
          },
        ])
        setIsCartMode(false)
        setLoading(false)
        return
      } catch {}
    }

    // Fallback: if cart has items, load cart
    if (cart.length > 0) {
      const resolved = cart
        .map((c) => {
          const prod = findProduct(c.id)
          if (!prod) return null
          return {
            id: prod.id,
            name: prod.name,
            price: Number(c.unitPrice ?? prod.price) || 0,
            qty: c.qty,
            image: prod.image,
            category: prod.category,
            variantLabel: c.variantLabel,
            cakeMessage: c.cakeMessage,
          }
        })
        .filter(Boolean) as CheckoutItem[]
      setItems(resolved)
      setIsCartMode(true)
    }
    setLoading(false)
  }, [mode, cart, findProduct])

  const subtotal = useMemo(
    () => items.reduce((sum, i) => sum + i.price * i.qty, 0),
    [items],
  )

  const selectedArea = LOCAL_AREAS.find((a) => a.id === selectedAreaId) || LOCAL_AREAS[1]
  const isPickup = selectedAreaId === 'pickup'
  const effectiveDistanceKm = isPickup
    ? 0
    : gpsDistanceKm !== null
      ? gpsDistanceKm
      : selectedArea.distanceKm

  const deliveryQuote = useMemo(
    () => getDeliveryQuote(effectiveDistanceKm, subtotal, isPickup),
    [effectiveDistanceKm, subtotal, isPickup],
  )

  const grandTotal = subtotal + deliveryQuote.deliveryFee
  const paymentSplit = useMemo(
    () => calculatePaymentSplit(grandTotal, paymentMode),
    [grandTotal, paymentMode],
  )

  const handleDetectGps = () => {
    if (!navigator.geolocation) {
      setGpsStatus('error')
      setGpsMessage('GPS is not supported in this browser. Please choose your area below.')
      return
    }
    setGpsStatus('loading')
    setGpsMessage('Checking your distance from Modhu Ka Purva Mod, Makanpur...')
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude
        const lng = pos.coords.longitude
        const dist = calculateDistanceKm(shopSettings.shopLat, shopSettings.shopLng, lat, lng)
        setCustomerCoords({ lat, lng })
        setGpsDistanceKm(dist)
        if (selectedAreaId === 'pickup') setSelectedAreaId('bhilwal-core')
        setGpsStatus('success')
        setGpsMessage(`GPS Location detected: ${dist} km from our shop.`)
      },
      () => {
        setGpsStatus('error')
        setGpsMessage('Could not access GPS permission. Please select your area from the dropdown.')
      },
      { enableHighAccuracy: true, timeout: 10000 },
    )
  }

  const handleAreaChange = (areaId: string) => {
    setSelectedAreaId(areaId)
    setGpsDistanceKm(null)
    setCustomerCoords(null)
    setGpsStatus('idle')
    setGpsMessage('')
  }

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitError('')

    if (!deliveryQuote.serviceable) {
      setSubmitError(deliveryQuote.reason || 'Delivery is unavailable for this selection.')
      return
    }

    setSubmitting(true)
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: name,
          phone,
          address: isPickup ? shopSettings.shopAddress : address,
          areaLabel: selectedArea.label,
          pincode,
          customerLat: customerCoords?.lat ?? null,
          customerLng: customerCoords?.lng ?? null,
          isPickup,
          distanceKm: effectiveDistanceKm,
          deliverySlot,
          cakeNote,
          items,
          paymentMode,
          paymentMethod,
          upiRef,
        }),
      })

      const data = await res.json()
      if (!res.ok) {
        setSubmitError(data.error || 'Could not place order. Please try again.')
        setSubmitting(false)
        return
      }

      const savedOrder = data.order
      recordOrder(savedOrder, isCartMode)
      if (!isCartMode) localStorage.removeItem('direct_buy_item')
      setConfirmedOrder(savedOrder)
    } catch {
      setSubmitError('Network error while placing order. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col justify-between bg-background">
        <SiteHeader />
        <main className="py-20 text-center text-muted-foreground">Loading Checkout...</main>
        <SiteFooter />
      </div>
    )
  }

  if (confirmedOrder) {
    const whatsappText = encodeURIComponent(
      `Hello Velnoxa - Cake & Decoration Hub!\nOrder ID: ${confirmedOrder.id}\nName: ${confirmedOrder.customerName}\nPhone: ${confirmedOrder.phone}\nItems: ${confirmedOrder.items.map((i: any) => `${i.name} x${i.qty}`).join(', ')}\nTotal: ₹${confirmedOrder.total}\nPaid Now (${confirmedOrder.paymentMode === 'half' ? '50% Advance' : '100% Full'}): ₹${confirmedOrder.payNow}\nDue on Delivery: ₹${confirmedOrder.dueOnDelivery}\nSlot: ${confirmedOrder.deliverySlot}\nAddress: ${confirmedOrder.address}`,
    )

    return (
      <div className="flex min-h-screen flex-col justify-between bg-background">
        <SiteHeader />
        <main className="mx-auto my-10 w-full max-w-lg px-4">
          <div className="rounded-2xl border border-border bg-card p-6 text-center shadow-xl sm:p-8">
            <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-full bg-primary/12 text-primary">
              <CheckCircle className="size-10" />
            </div>
            <h1 className="mb-2 text-2xl font-bold text-foreground">Order Confirmed!</h1>
            <p className="mb-5 text-sm text-muted-foreground">
              Order <strong>#{confirmedOrder.id}</strong> has been received at{' '}
              {SHOP_INFO.shortAddress}.
            </p>

            <div className="mb-6 space-y-2 rounded-xl border border-border bg-background p-4 text-left text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Order Total:</span>
                <strong className="text-foreground">{formatPrice(confirmedOrder.total)}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">
                  Advance Paid ({confirmedOrder.paymentMode === 'half' ? '50% Half' : '100% Full'}):
                </span>
                <strong className="text-primary">{formatPrice(confirmedOrder.payNow)}</strong>
              </div>
              <div className="flex justify-between border-t border-border pt-2">
                <span className="text-muted-foreground">Balance Due on Delivery:</span>
                <strong className="text-foreground">
                  {formatPrice(confirmedOrder.dueOnDelivery)}
                </strong>
              </div>
              <div className="pt-1 text-xs text-muted-foreground">
                <strong>Slot:</strong> {confirmedOrder.deliverySlot} ·{' '}
                {confirmedOrder.isPickup
                  ? 'Self-Pickup at Shop'
                  : `${confirmedOrder.distanceKm} km delivery`}
              </div>
            </div>

            <div className="space-y-3">
              <a
                href={`https://wa.me/${shopSettings.whatsappNumber}?text=${whatsappText}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white transition hover:bg-emerald-500"
              >
                <MessageCircle className="size-4" /> Send Order Slip on WhatsApp
              </a>
              <div className="grid grid-cols-2 gap-3">
                <Link
                  href="/orders"
                  className="rounded-xl border border-border py-3 text-sm font-semibold text-foreground transition hover:border-primary"
                >
                  Track Order
                </Link>
                <button
                  onClick={() => router.push('/')}
                  className="rounded-xl bg-primary py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
                >
                  Shop More
                </button>
              </div>
            </div>
          </div>
        </main>
        <SiteFooter />
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="flex min-h-screen flex-col justify-between bg-background">
        <SiteHeader />
        <main className="mx-auto my-16 max-w-md px-4 text-center">
          <ShoppingBag className="mx-auto size-14 text-muted-foreground" />
          <h1 className="mt-4 text-xl font-bold text-foreground">No items selected</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Add cakes, biscuits, namkeen, chocolates or decoration items first.
          </p>
          <Link
            href="/"
            className="mt-5 inline-block rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground"
          >
            Browse Store
          </Link>
        </main>
        <SiteFooter />
      </div>
    )
  }

  const upiLink = `upi://pay?pa=${encodeURIComponent(shopSettings.upiId)}&pn=${encodeURIComponent('Velnoxa Cake & Decoration Hub')}&am=${paymentSplit.payNow}&cu=INR`

  return (
    <div className="flex min-h-screen flex-col justify-between bg-background">
      <SiteHeader />
      <main className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-6 px-4 py-6 sm:gap-8 sm:py-8 lg:grid-cols-12">
        {/* Left: Delivery Zone, Address & Payment */}
        <div className="space-y-6 lg:col-span-7">
          {/* Shop Radius Banner */}
          <div className="rounded-2xl border border-primary/30 bg-primary/10 p-4 text-xs sm:text-sm">
            <p className="flex items-center gap-2 font-bold text-foreground">
              <Store className="size-4 text-primary shrink-0" />
              Dispatch Hub: {shopSettings.shopAddress}
            </p>
            <p className="mt-1 text-muted-foreground">
              Free delivery within <strong>3 km</strong> (min ₹{SHOP_INFO.minOrderAmount} booking) ·
              3–5 km: <strong>₹29</strong> · 5–8 km: <strong>₹39</strong> · 8–10 km:{' '}
              <strong>₹49</strong>
            </p>
          </div>

          {/* 10km Range Checker & Address Form */}
          <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 text-lg font-bold text-foreground sm:text-xl">
                <MapPin className="size-5 text-primary" /> 10 km Delivery Check &amp; Address
              </h2>
              <button
                type="button"
                onClick={handleDetectGps}
                className="flex items-center gap-1.5 rounded-full border border-primary bg-primary/10 px-3.5 py-1.5 text-xs font-bold text-primary transition hover:bg-primary/20"
              >
                <Navigation className="size-3.5" />
                {gpsStatus === 'loading' ? 'Detecting...' : 'Detect My GPS Location'}
              </button>
            </div>

            {gpsMessage && (
              <div
                className={`mb-4 rounded-xl border p-3 text-xs font-medium ${
                  gpsStatus === 'error'
                    ? 'border-amber-500/40 bg-amber-500/10 text-amber-200'
                    : 'border-primary/30 bg-primary/10 text-foreground'
                }`}
              >
                {gpsMessage}
              </div>
            )}

            <form id="checkout-form" onSubmit={handlePlaceOrder} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">
                  Select Nearby Area / Village or Self-Pickup
                </label>
                <select
                  value={selectedAreaId}
                  onChange={(e) => handleAreaChange(e.target.value)}
                  className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none focus:border-primary"
                >
                  {LOCAL_AREAS.map((area) => (
                    <option key={area.id} value={area.id}>
                      {area.label}
                    </option>
                  ))}
                </select>
              </div>

              <div
                className={`rounded-xl border p-3 text-xs font-semibold ${
                  deliveryQuote.serviceable
                    ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                    : 'border-destructive/50 bg-destructive/10 text-red-300'
                }`}
              >
                {deliveryQuote.serviceable ? (
                  <span>
                    ✓ {deliveryQuote.slabLabel} ({deliveryQuote.distanceKm} km from shop)
                  </span>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5">
                      <AlertTriangle className="size-4 shrink-0" />
                      {deliveryQuote.reason}
                    </span>
                    {effectiveDistanceKm > SHOP_INFO.maxRadiusKm && (
                      <button
                        type="button"
                        onClick={() => handleAreaChange('pickup')}
                        className="rounded-lg bg-primary px-3 py-1 text-xs font-bold text-primary-foreground"
                      >
                        Switch to Self-Pickup
                      </button>
                    )}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-muted-foreground">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-muted-foreground">
                    Mobile Number
                  </label>
                  <input
                    type="tel"
                    required
                    pattern="[0-9+\-\s]{10,15}"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="10-digit mobile number"
                    className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none focus:border-primary"
                  />
                </div>
              </div>

              {!isPickup && (
                <>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-muted-foreground">
                      Complete Delivery Address (House / Village / Landmark)
                    </label>
                    <textarea
                      required
                      rows={2}
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="House No, Mohalla / Village, Nearby Landmark, Bhilwal, Barabanki"
                      className="w-full resize-none rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none focus:border-primary"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-muted-foreground">
                        Pincode
                      </label>
                      <input
                        type="text"
                        required
                        pattern="[0-9]{6}"
                        value={pincode}
                        onChange={(e) => setPincode(e.target.value)}
                        placeholder="225126"
                        className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none focus:border-primary"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-muted-foreground">
                        Delivery Slot
                      </label>
                      <select
                        value={deliverySlot}
                        onChange={(e) => setDeliverySlot(e.target.value)}
                        className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none focus:border-primary"
                      >
                        <option>Express (Within 2 Hours)</option>
                        <option>Morning (10 AM – 1 PM)</option>
                        <option>Afternoon (1 PM – 4 PM)</option>
                        <option>Evening (4 PM – 8 PM)</option>
                        <option>Midnight Surprise (11 PM – 12 AM)</option>
                      </select>
                    </div>
                  </div>
                </>
              )}

              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">
                  Cake Message / Eggless / Packing Note (Optional)
                </label>
                <input
                  type="text"
                  maxLength={80}
                  value={cakeNote}
                  onChange={(e) => setCakeNote(e.target.value)}
                  placeholder="e.g. Write 'Happy Birthday Ananya', Eggless preferred"
                  className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none focus:border-primary"
                />
              </div>
            </form>
          </div>

          {/* Payment Option: 50% Half Advance OR 100% Full Payment */}
          <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
            <h2 className="mb-2 flex items-center gap-2 text-lg font-bold text-foreground sm:text-xl">
              <CreditCard className="size-5 text-primary" /> Choose Payment Option
            </h2>
            <p className="mb-4 text-xs text-muted-foreground">
              Pay 50% advance now to confirm your order and pay the remaining 50% on delivery, or
              pay 100% upfront.
            </p>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setPaymentMode('half')}
                className={`rounded-xl border p-4 text-left transition ${
                  paymentMode === 'half'
                    ? 'border-primary bg-primary/10'
                    : 'border-border bg-background hover:border-primary/40'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-foreground">50% Half Payment Now</span>
                  <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold text-primary-foreground">
                    Popular
                  </span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  Pay <strong>{formatPrice(Math.ceil(grandTotal * 0.5))}</strong> now ·{' '}
                  <strong>{formatPrice(grandTotal - Math.ceil(grandTotal * 0.5))}</strong> on
                  delivery
                </p>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMode('full')}
                className={`rounded-xl border p-4 text-left transition ${
                  paymentMode === 'full'
                    ? 'border-primary bg-primary/10'
                    : 'border-border bg-background hover:border-primary/40'
                }`}
              >
                <span className="text-sm font-bold text-foreground">100% Full Payment Now</span>
                <p className="mt-1 text-xs text-muted-foreground">
                  Pay <strong>{formatPrice(grandTotal)}</strong> now · <strong>₹0</strong> due on
                  delivery
                </p>
              </button>
            </div>

            <div className="mt-4 space-y-3 border-t border-border pt-4">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('upi')}
                  className={`flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-bold ${
                    paymentMethod === 'upi'
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border bg-background text-foreground'
                  }`}
                >
                  <Smartphone className="size-3.5" /> UPI / PhonePe / GPay
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('card')}
                  className={`flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-bold ${
                    paymentMethod === 'card'
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border bg-background text-foreground'
                  }`}
                >
                  <CreditCard className="size-3.5" /> Card / Online Pay
                </button>
              </div>

              <div className="rounded-xl border border-border bg-background p-3.5 text-xs space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span>
                    Shop UPI ID: <strong className="text-foreground">{shopSettings.upiId}</strong>
                  </span>
                  <a
                    href={upiLink}
                    className="rounded-lg bg-primary/15 px-3 py-1 font-bold text-primary hover:bg-primary/25"
                  >
                    Open UPI App ({formatPrice(paymentSplit.payNow)})
                  </a>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-muted-foreground">
                    UPI Reference / Transaction ID (Optional — or share screenshot on WhatsApp)
                  </label>
                  <input
                    type="text"
                    form="checkout-form"
                    value={upiRef}
                    onChange={(e) => setUpiRef(e.target.value)}
                    placeholder="e.g. 432198765432"
                    className="w-full rounded-lg border border-border bg-card px-3 py-2 text-xs text-foreground outline-none focus:border-primary"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Order Summary */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 space-y-5 rounded-2xl border border-border bg-card p-5 sm:p-6">
            <h2 className="flex items-center gap-2 text-xl font-bold text-foreground">
              <ShoppingBag className="size-5 text-primary" /> Order Summary ({items.length})
            </h2>

            <div className="max-h-64 space-y-3 overflow-y-auto pr-1">
              {items.map((item, idx) => (
                <div
                  key={`${item.id}-${idx}`}
                  className="flex gap-3 rounded-xl border border-border bg-background p-2.5"
                >
                  <img
                    src={item.image || '/placeholder.svg'}
                    alt={item.name}
                    className="size-16 shrink-0 rounded-lg bg-muted object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <h4 className="line-clamp-1 text-sm font-medium text-foreground">{item.name}</h4>
                    {item.variantLabel && (
                      <p className="text-[11px] font-medium text-primary">{item.variantLabel}</p>
                    )}
                    {item.cakeMessage && (
                      <p className="text-[11px] text-muted-foreground">
                        Msg: &quot;{item.cakeMessage}&quot;
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground">Qty: {item.qty}</p>
                    <p className="mt-0.5 text-sm font-bold text-primary">
                      {formatPrice(item.price * item.qty)}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-2.5 border-t border-border pt-3 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Items Subtotal</span>
                <span className="text-foreground">{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>
                  Delivery ({isPickup ? 'Self-Pickup' : `${effectiveDistanceKm} km`})
                </span>
                <span className={deliveryQuote.deliveryFee === 0 ? 'font-semibold text-emerald-400' : ''}>
                  {deliveryQuote.deliveryFee === 0
                    ? 'FREE'
                    : formatPrice(deliveryQuote.deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between border-t border-dashed border-border pt-2.5 text-base font-bold text-foreground">
                <span>Grand Total</span>
                <span>{formatPrice(grandTotal)}</span>
              </div>
              <div className="rounded-xl bg-primary/10 p-3 text-xs space-y-1">
                <div className="flex justify-between font-bold text-primary">
                  <span>
                    Pay Now ({paymentMode === 'half' ? '50% Advance' : '100% Full'}):
                  </span>
                  <span>{formatPrice(paymentSplit.payNow)}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Balance Due on Delivery:</span>
                  <span className="font-semibold text-foreground">
                    {formatPrice(paymentSplit.dueOnDelivery)}
                  </span>
                </div>
              </div>
            </div>

            {submitError && (
              <div className="rounded-xl border border-destructive/50 bg-destructive/10 p-3 text-xs font-semibold text-red-300">
                {submitError}
              </div>
            )}

            <button
              type="submit"
              form="checkout-form"
              disabled={submitting || !deliveryQuote.serviceable}
              className="w-full rounded-xl bg-primary py-3.5 text-center text-sm font-bold text-primary-foreground shadow-lg shadow-primary/15 transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting
                ? 'Placing Order...'
                : `Confirm Order · Pay ${formatPrice(paymentSplit.payNow)} Now`}
            </button>

            <p className="flex items-center justify-center gap-1.5 text-center text-[11px] text-muted-foreground">
              <Truck className="size-3.5 text-primary" /> Serving within 10 km of Bhilwal, Barabanki
            </p>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background text-muted-foreground">
          Loading Checkout...
        </div>
      }
    >
      <CheckoutContent />
    </Suspense>
  )
}