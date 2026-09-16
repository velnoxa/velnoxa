import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

// 1. डेटाबेस से सारे प्रोडक्ट्स लाने के लिए (GET Request)
export async function GET() {
  try {
    const { data: products, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Supabase fetch error:', error)
      return NextResponse.json({ error: 'Database fetch failed' }, { status: 500 })
    }

    return NextResponse.json(products || [])
  } catch (error) {
    console.error('Unexpected GET error:', error)
    return NextResponse.json({ error: 'Database fetch failed' }, { status: 500 })
  }
}

// 2. एडमिन पैनल से नया प्रोडक्ट सेव करने के लिए (POST Request)
export async function POST(request: Request) {
  try {
    const body = await request.json()
    
    const newProduct = {
      // Supabase में id (uuid/text) जनरेट करना बेहतर है, या कस्टम 'VLX-...' यूज़ करें
      id: "VLX-" + Math.floor(1000 + Math.random() * 9000),
      title: body.title,
      price: Number(body.price),
      originalPrice: Number(body.originalPrice) || Number(body.price),
      stock: Number(body.stock),
      category: body.category,
      image: body.image || "/placeholder.svg",
      rating: 5.0,
      // name, mrp: फ़्रंटएंड को सपोर्ट करने के लिए अगर ज़रुरत हो
      name: body.title, 
      mrp: Number(body.originalPrice) || Number(body.price),
    }

    const { data, error } = await supabase
      .from('products')
      .insert([newProduct])
      .select()

    if (error) {
      console.error('Supabase insert error:', error)
      return NextResponse.json({ error: 'Database insert failed' }, { status: 500 })
    }

    return NextResponse.json({ success: true, product: data[0] })
  } catch (error) {
    console.error('Unexpected POST error:', error)
    return NextResponse.json({ error: 'Database insert failed' }, { status: 500 })
  }
}