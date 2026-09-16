"use client"

import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { CreditCard, Truck, MapPin, CheckCircle, ShoppingBag } from 'lucide-react'
import { formatPrice } from '@/lib/data'

export default function CheckoutPage() {
  const router = useRouter()
  const [product, setProduct] = useState<any>(null)
  const [loading, setLoading] = useState(true) // 👈 लोडिंग स्टेट जोड़ी
  
  // Form States
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [city, setCity] = useState('')
  const [pincode, setPincode] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('cod')
  const [isSuccess, setIsSuccess] = useState(false)

  useEffect(() => {
    // चेकआउट पर आते ही देखें कि कौन सा प्रोडक्ट खरीदना है
    const buyItem = localStorage.getItem("direct_buy_item")
    if (buyItem) {
      setProduct(JSON.parse(buyItem))
    } else {
      // अगर कोई प्रोडक्ट सेलेक्ट नहीं है तो होम पेज पर भेज दो
      router.push('/')
    }
    setLoading(false) // 👈 डेटा चेक होने के बाद लोडिंग बंद
  }, [router])

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault()
    setIsSuccess(true)
    localStorage.removeItem("direct_buy_item")
  }

  // 1. अगर अभी डेटा लोड हो रहा है, तो एक सुंदर लोडिंग दिखाओ (क्रैश होने से बचाएगा)
  if (loading) {
    return (
      <div className="min-h-screen bg-background flex flex-col justify-between">
        <SiteHeader />
        <main className="text-center py-20 text-muted-foreground">
          <p>Loading Checkout Details...</p>
        </main>
        <SiteFooter />
      </div>
    )
  }

  // 2. अगर ऑर्डर सक्सेस हो गया हो
  if (isSuccess) {
    return (
      <div className="min-h-screen bg-background flex flex-col justify-between">
        <SiteHeader />
        <main className="mx-auto max-w-md p-8 my-12 text-center bg-card border border-border rounded-2xl shadow-xl">
          <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-primary/10 text-primary mb-6">
            <CheckCircle className="size-10" />
          </div>
          <h1 className="text-2xl font-bold text-foreground mb-2">Order Successful! 🎉</h1>
          <p className="text-muted-foreground text-sm mb-6">
            Shukriya! Aapka order accept ho gaya hai aur jald hi aapke address par deliver ho jayega.
          </p>
          <button 
            onClick={() => router.push('/')}
            className="w-full bg-primary text-primary-foreground py-3 rounded-xl font-semibold hover:opacity-90 transition"
          >
            Continue Shopping
          </button>
        </main>
        <SiteFooter />
      </div>
    )
  }

  // 3. अगर प्रोडक्ट नहीं मिला, तो कुछ मत दिखाओ
  if (!product) return null

  const price = Number(product.price) || 0
  const deliveryCharge = price > 500 ? 0 : 40
  const totalPrice = price + deliveryCharge

  return (
    <div className="min-h-screen bg-background flex flex-col justify-between">
      <SiteHeader />
      <main className="mx-auto max-w-7xl w-full px-4 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Side: Address & Payment Form */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-card border border-border rounded-2xl p-6">
            <h2 className="text-xl font-bold text-foreground flex items-center gap-2 mb-6">
              <MapPin className="size-5 text-primary" /> Delivery Address
            </h2>
            
            <form id="checkout-form" onSubmit={handlePlaceOrder} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">Full Name</label>
                  <input type="text" required value={name} onChange={e => setName(e.target.value)} placeholder="John Doe" className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm text-foreground outline-none focus:border-primary" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">Phone Number</label>
                  <input type="tel" required pattern="[0-9]{10}" value={phone} onChange={e => setPhone(e.target.value)} placeholder="10 Digit Mobile No." className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm text-foreground outline-none focus:border-primary" />
                </div>
              </div>
              
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">Complete Address</label>
                <textarea required rows={3} value={address} onChange={e => setAddress(e.target.value)} placeholder="House No, Building, Street Name..." className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm text-foreground outline-none focus:border-primary resize-none" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">City</label>
                  <input type="text" required value={city} onChange={e => setCity(e.target.value)} placeholder="Mumbai" className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm text-foreground outline-none focus:border-primary" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">Pincode</label>
                  <input type="text" required pattern="[0-9]{6}" value={pincode} onChange={e => setPincode(e.target.value)} placeholder="400001" className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm text-foreground outline-none focus:border-primary" />
                </div>
              </div>
            </form>
          </div>

          {/* Payment Method */}
          <div className="bg-card border border-border rounded-2xl p-6">
            <h2 className="text-xl font-bold text-foreground flex items-center gap-2 mb-6">
              <CreditCard className="size-5 text-primary" /> Payment Method
            </h2>
            <div className="space-y-3">
              <label className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition ${paymentMethod === 'cod' ? 'border-primary bg-primary/5 text-foreground' : 'border-border text-muted-foreground'}`}>
                <div className="flex items-center gap-3">
                  <input type="radio" name="payment" value="cod" checked={paymentMethod === 'cod'} onChange={() => setPaymentMethod('cod')} className="accent-primary" />
                  <span className="text-sm font-semibold text-foreground">Cash on Delivery (COD)</span>
                </div>
                <Truck className="size-5" />
              </label>

              <label className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition ${paymentMethod === 'upi' ? 'border-primary bg-primary/5 text-foreground' : 'border-border text-muted-foreground'}`}>
                <div className="flex items-center gap-3">
                  <input type="radio" name="payment" value="upi" checked={paymentMethod === 'upi'} onChange={() => setPaymentMethod('upi')} className="accent-primary" />
                  <span className="text-sm font-semibold text-foreground">UPI / Scan QR</span>
                </div>
                <span className="text-xs font-bold bg-muted px-2 py-1 rounded">Fast</span>
              </label>
            </div>
          </div>
        </div>

        {/* Right Side: Order Summary */}
        <div className="lg:col-span-5">
          <div className="bg-card border border-border rounded-2xl p-6 sticky top-24 space-y-6">
            <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
              <ShoppingBag className="size-5 text-primary" /> Order Summary
            </h2>
            
            {/* Product Card Details */}
            <div className="flex gap-4 p-3 bg-background rounded-xl border border-border">
              <div className="size-20 bg-muted rounded-lg overflow-hidden flex-shrink-0">
                <img src={product.image || '/placeholder.svg'} alt={product.name || product.title} className="w-full h-full object-cover" />
              </div>
              <div>
                <h4 className="text-sm font-medium text-foreground line-clamp-2">{product.name || product.title}</h4>
                <p className="text-xs text-muted-foreground mt-1">Category: {product.category || 'General'}</p>
                <p className="text-sm font-bold text-primary mt-1">{formatPrice(price)}</p>
              </div>
            </div>

            {/* Price Calculations */}
            <div className="space-y-3 pt-2 border-t border-border text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Price</span>
                <span>{formatPrice(price)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Delivery Charges</span>
                <span className={deliveryCharge === 0 ? "text-accent font-medium" : ""}>
                  {deliveryCharge === 0 ? "FREE" : formatPrice(deliveryCharge)}
                </span>
              </div>
              <div className="flex justify-between text-base font-bold text-foreground pt-3 border-t border-dashed border-border">
                <span>Total Amount</span>
                <span>{formatPrice(totalPrice)}</span>
              </div>
            </div>

            <button 
              type="submit"
              form="checkout-form"
              className="w-full bg-primary text-primary-foreground py-3.5 rounded-xl font-bold text-center hover:opacity-95 transition shadow-lg shadow-primary/10"
            >
              Place Order ({formatPrice(totalPrice)})
            </button>
          </div>
        </div>

      </main>
      <SiteFooter />
    </div>
  )
}