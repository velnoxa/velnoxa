import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { SHOP_INFO } from '@/lib/delivery'
import { supabase } from '@/lib/supabase'

export type OrderStatus =
  | 'Order Received'
  | 'Preparing / Baking'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled'

export type OrderItemRecord = {
  id: string
  name: string
  price: number
  qty: number
  image?: string
  variantLabel?: string
  cakeMessage?: string
}

export type OrderRecord = {
  id: string
  createdAt: string
  date: string
  customerName: string
  phone: string
  address: string
  areaLabel?: string
  pincode?: string
  customerLat?: number | null
  customerLng?: number | null
  isPickup: boolean
  distanceKm: number
  deliverySlot: string
  cakeNote?: string
  items: OrderItemRecord[]
  subtotal: number
  deliveryFee: number
  total: number
  paymentMode: 'half' | 'full'
  paymentMethod: 'upi' | 'card'
  upiRef?: string
  payNow: number
  dueOnDelivery: number
  balancePaid?: boolean
  status: OrderStatus
}

export type ShopSettings = {
  shopLat: number
  shopLng: number
  upiId: string
  whatsappNumber: string
  shopAddress: string
}

type DbShape = {
  orders: OrderRecord[]
  settings: ShopSettings
}

const DATA_DIR = process.env.VERCEL
  ? path.join(os.tmpdir(), 'velnoxa-data')
  : path.join(process.cwd(), 'data')
const DB_FILE = path.join(DATA_DIR, 'velnoxa-db.json')

const DEFAULT_SETTINGS: ShopSettings = {
  shopLat: SHOP_INFO.defaultLat,
  shopLng: SHOP_INFO.defaultLng,
  upiId: SHOP_INFO.defaultUpiId,
  whatsappNumber: SHOP_INFO.defaultWhatsapp,
  shopAddress: SHOP_INFO.address,
}

function readLocalDb(): DbShape {
  try {
    if (!fs.existsSync(DB_FILE)) {
      return { orders: [], settings: { ...DEFAULT_SETTINGS } }
    }
    const raw = fs.readFileSync(DB_FILE, 'utf8')
    const parsed = JSON.parse(raw)
    return {
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      settings: { ...DEFAULT_SETTINGS, ...(parsed.settings || {}) },
    }
  } catch {
    return { orders: [], settings: { ...DEFAULT_SETTINGS } }
  }
}

function writeLocalDb(db: DbShape) {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true })
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf8')
  } catch {
    // Ignore read-only FS errors in restricted serverless environments
  }
}

export async function getOrders(): Promise<OrderRecord[]> {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false })

      if (!error && Array.isArray(data)) {
        return data.map((row: any) => (row.payload ? row.payload : row))
      }
    } catch {}
  }

  return readLocalDb().orders
}

export async function createOrder(order: OrderRecord): Promise<OrderRecord> {
  if (supabase) {
    try {
      const { error } = await supabase.from('orders').insert([
        {
          id: order.id,
          created_at: order.createdAt,
          status: order.status,
          balance_paid: Boolean(order.balancePaid),
          payload: order,
        },
      ])
      if (!error) return order
    } catch {}
  }

  const db = readLocalDb()
  db.orders.unshift(order)
  writeLocalDb(db)
  return order
}

export async function updateOrder(
  id: string,
  patch: Partial<Pick<OrderRecord, 'status' | 'balancePaid'>>,
): Promise<OrderRecord | null> {
  if (supabase) {
    try {
      const { data: existing, error: fetchErr } = await supabase
        .from('orders')
        .select('*')
        .eq('id', id)
        .single()

      if (!fetchErr && existing) {
        const current: OrderRecord = existing.payload ? existing.payload : existing
        const updated: OrderRecord = { ...current, ...patch }
        const { error: updErr } = await supabase
          .from('orders')
          .update({
            status: updated.status,
            balance_paid: Boolean(updated.balancePaid),
            payload: updated,
          })
          .eq('id', id)
        if (!updErr) return updated
      }
    } catch {}
  }

  const db = readLocalDb()
  const idx = db.orders.findIndex((o) => o.id === id)
  if (idx === -1) return null
  db.orders[idx] = { ...db.orders[idx], ...patch }
  writeLocalDb(db)
  return db.orders[idx]
}

export async function getShopSettings(): Promise<ShopSettings> {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('shop_settings')
        .select('*')
        .eq('id', 'default')
        .single()
      if (!error && data?.payload) {
        return { ...DEFAULT_SETTINGS, ...data.payload }
      }
    } catch {}
  }

  return readLocalDb().settings
}

export async function updateShopSettings(patch: Partial<ShopSettings>): Promise<ShopSettings> {
  const current = await getShopSettings()
  const updated: ShopSettings = { ...current, ...patch }

  if (supabase) {
    try {
      const { error } = await supabase.from('shop_settings').upsert(
        {
          id: 'default',
          payload: updated,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'id' },
      )
      if (!error) return updated
    } catch {}
  }

  const db = readLocalDb()
  db.settings = updated
  writeLocalDb(db)
  return updated
}
