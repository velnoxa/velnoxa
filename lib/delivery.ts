export const SHOP_INFO = {
  name: 'Velnoxa - Cake & Decoration Hub',
  address: 'Modhu Ka Purva Mod, Makanpur, Bhilwal, Barabanki, Uttar Pradesh - 225126',
  shortAddress: 'Modhu Ka Purva Mod, Makanpur, Bhilwal, Barabanki',
  pincode: '225126',
  defaultLat: 26.67,
  defaultLng: 81.305,
  maxRadiusKm: 10,
  minOrderAmount: 199,
  defaultUpiId: 'velnoxa@upi',
  defaultWhatsapp: '919999999999',
}

export type LocalAreaOption = {
  id: string
  label: string
  distanceKm: number
}

export const LOCAL_AREAS: LocalAreaOption[] = [
  { id: 'pickup', label: 'Self-Pickup at Shop (Modhu Ka Purva Mod, Makanpur)', distanceKm: 0 },
  { id: 'bhilwal-core', label: 'Modhu Ka Purva / Makanpur / Bhilwal (0–3 km)', distanceKm: 1.5 },
  { id: 'khanpur', label: 'Khanpur / Dundipur / Near Bhilwal (2–3 km)', distanceKm: 2.7 },
  { id: 'trivediganj', label: 'Trivediganj / Gangapur / Dahila (3–5 km)', distanceKm: 4.2 },
  { id: 'khwajapur', label: 'Khwajapur / Deedan Panah / Bhitri (5–8 km)', distanceKm: 6.6 },
  { id: 'haidergarh-road', label: 'Gerawan / Saray Tigai / Nearby 10 km Belt (8–10 km)', distanceKm: 9.2 },
]

export function calculateDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180
  const R = 6371 // Earth radius in km
  const dLat = toRad(lat2 - lat1)
  const dLng = toRad(lng2 - lng1)
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return Math.round(R * c * 10) / 10
}

export type DeliveryQuote = {
  serviceable: boolean
  isPickup: boolean
  distanceKm: number
  deliveryFee: number
  slabLabel: string
  reason?: string
}

export function getDeliveryQuote(
  distanceKm: number,
  subtotal: number,
  isPickup = false,
): DeliveryQuote {
  if (isPickup) {
    return {
      serviceable: true,
      isPickup: true,
      distanceKm: 0,
      deliveryFee: 0,
      slabLabel: 'Self-Pickup at Shop (FREE)',
    }
  }

  if (subtotal < SHOP_INFO.minOrderAmount) {
    return {
      serviceable: false,
      isPickup: false,
      distanceKm,
      deliveryFee: 0,
      slabLabel: 'Minimum order ₹199 required',
      reason: `Minimum booking amount is ₹${SHOP_INFO.minOrderAmount}. Please add ₹${SHOP_INFO.minOrderAmount - subtotal} more.`,
    }
  }

  if (distanceKm > SHOP_INFO.maxRadiusKm) {
    return {
      serviceable: false,
      isPickup: false,
      distanceKm,
      deliveryFee: 0,
      slabLabel: 'Outside 10 km delivery zone',
      reason: `Your location is ${distanceKm} km away. We deliver within ${SHOP_INFO.maxRadiusKm} km of Modhu Ka Purva Mod, Makanpur, Bhilwal. You can choose Self-Pickup instead!`,
    }
  }

  if (distanceKm <= 3) {
    return {
      serviceable: true,
      isPickup: false,
      distanceKm,
      deliveryFee: 0,
      slabLabel: '0–3 km Zone: FREE Delivery',
    }
  }

  if (distanceKm <= 5) {
    return {
      serviceable: true,
      isPickup: false,
      distanceKm,
      deliveryFee: 29,
      slabLabel: '3–5 km Zone: ₹29 Delivery',
    }
  }

  if (distanceKm <= 8) {
    return {
      serviceable: true,
      isPickup: false,
      distanceKm,
      deliveryFee: 39,
      slabLabel: '5–8 km Zone: ₹39 Delivery',
    }
  }

  return {
    serviceable: true,
    isPickup: false,
    distanceKm,
    deliveryFee: 49,
    slabLabel: '8–10 km Zone: ₹49 Delivery',
  }
}

export function calculatePaymentSplit(grandTotal: number, paymentMode: 'half' | 'full') {
  if (paymentMode === 'full') {
    return {
      paymentMode: 'full' as const,
      payNow: grandTotal,
      dueOnDelivery: 0,
    }
  }
  const payNow = Math.ceil(grandTotal * 0.5)
  const dueOnDelivery = Math.max(0, grandTotal - payNow)
  return {
    paymentMode: 'half' as const,
    payNow,
    dueOnDelivery,
  }
}
