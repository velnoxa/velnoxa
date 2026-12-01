import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { products as defaultProducts } from '@/lib/data'

export async function GET() {
  if (!supabase) {
    return NextResponse.json(defaultProducts)
  }

  try {
    const { data: products, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      return NextResponse.json(defaultProducts)
    }

    return NextResponse.json(products && products.length > 0 ? products : defaultProducts)
  } catch {
    return NextResponse.json(defaultProducts)
  }
}

export async function POST(request: Request) {
  if (!supabase) {
    return NextResponse.json(
      { error: 'Supabase not configured; saved locally instead.' },
      { status: 503 },
    )
  }

  try {
    const body = await request.json()

    const newProduct = {
      id: 'VLX-' + Math.floor(1000 + Math.random() * 9000),
      title: body.title,
      price: Number(body.price),
      originalPrice: Number(body.originalPrice) || Number(body.price),
      stock: Number(body.stock),
      category: body.category,
      image: body.image || '/placeholder.svg',
      rating: 4.8,
      name: body.title,
      mrp: Number(body.originalPrice) || Number(body.price),
    }

    const { data, error } = await supabase.from('products').insert([newProduct]).select()

    if (error) {
      return NextResponse.json({ error: 'Database insert failed' }, { status: 500 })
    }

    return NextResponse.json({ success: true, product: data[0] })
  } catch {
    return NextResponse.json({ error: 'Database insert failed' }, { status: 500 })
  }
}