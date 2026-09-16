"use client"

import React, { useEffect, useState } from "react"
import { LayoutDashboard, PlusCircle, Boxes, Pencil, Trash2 } from "lucide-react"

type Category = 
  | "Electronics" | "Fashion" | "Home & Living" | "Beauty" | "Appliances" 
  | "Audio" | "Gaming" | "Watches" | "Cameras" | "Sports" | "Bags" | "Grocery"

const CATEGORIES: Category[] = [
  "Electronics", "Fashion", "Home & Living", "Beauty", "Appliances", 
  "Audio", "Gaming", "Watches", "Cameras", "Sports", "Bags", "Grocery"
]

type Product = {
  id: string
  _id?: string
  title: string
  price: number
  originalPrice: number
  stock: number
  category: Category 
  image: string
  rating: number
}

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState<"dashboard" | "add-product" | "inventory">("dashboard")
  const [products, setProducts] = useState<Product[]>([])

  // Form States
  const [title, setTitle] = useState("")
  const [price, setPrice] = useState("")
  const [origPrice, setOrigPrice] = useState("")
  const [category, setCategory] = useState<Category>("Electronics")
  const [stock, setStock] = useState("")
  const [imagePreview, setImagePreview] = useState<string>("")
  const [editingId, setEditingId] = useState<string | null>(null)

  // 🎯 1. MongoDB API से सारे प्रोडक्ट्स लोड करना
  const fetchProducts = async () => {
    try {
      const res = await fetch("/api/products")
      const data = await res.json()
      if (Array.isArray(data)) {
        setProducts(data)
      }
    } catch (err) {
      console.error("Products load nahi ho paye:", err)
    }
  }

  useEffect(() => {
    fetchProducts()
  }, [])

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert("Bhai, photo 2MB se chhoti honi chahiye!")
        return
      }
      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  // 🎯 2. Product को API के ज़रिए MongoDB में पोस्ट करना
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const productData = {
      title,
      price,
      originalPrice: origPrice || price,
      stock,
      category,
      image: imagePreview
    }

    try {
      if (editingId) {
        // Edit flow (भविष्य के लिए API)
        alert("Boss, the edit logic is being updated!")
      } else {
        // Naya product data database me bhejna
        const res = await fetch("/api/products", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(productData)
        })

        if (res.ok) {
          alert("🎉Congratulations, boss! The product is live in the permanent MongoDB database.")
          fetchProducts() // लिस्ट तुरंत रीलोड करें
        } else {
          alert("❌ Error: Database me save nahi ho paya. (.env.local check karein)")
        }
      }
    } catch (err) {
      alert("❌ Server issue: Connect nahi ho paya.")
    }
    
    setTitle("")
    setPrice("")
    setOrigPrice("")
    setStock("")
    setImagePreview("")
    setActiveTab("inventory")
  }

  const handleDelete = (id: string) => {
    alert("Delete logic permanent data par set ho raha hai!")
  }

  return (
    <div className="min-h-screen flex bg-[#0b0b0b] text-gray-200 font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-black border-r border-gray-800 flex flex-col hidden md:flex">
        <div className="p-6 border-b border-gray-800">
          <h1 className="text-2xl font-serif font-bold text-white tracking-wider">
            VELNOXA <span className="text-pink-600">HUB</span>
          </h1>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <button onClick={() => setActiveTab("dashboard")} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === "dashboard" ? "bg-pink-600/10 text-pink-500" : "hover:bg-gray-900 text-gray-400"}`}>
            <LayoutDashboard size={20} /> Dashboard
          </button>
          <button onClick={() => { setEditingId(null); setTitle(""); setPrice(""); setOrigPrice(""); setStock(""); setImagePreview(""); setActiveTab("add-product"); }} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === "add-product" ? "bg-pink-600/10 text-pink-500" : "hover:bg-gray-900 text-gray-400"}`}>
            <PlusCircle size={20} /> Add Product
          </button>
          <button onClick={() => setActiveTab("inventory")} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === "inventory" ? "bg-pink-600/10 text-pink-500" : "hover:bg-gray-900 text-gray-400"}`}>
            <Boxes size={20} /> Inventory
          </button>
        </nav>
      </aside>

      <main className="flex-1 flex flex-col h-screen overflow-y-auto">
        <header className="bg-black/50 border-b border-gray-800 px-8 py-4">
          <h2 className="text-xl font-semibold text-white capitalize">{activeTab.replace('-', ' ')}</h2>
        </header>

        {/* Mobile Tabs */}
        <div className="flex md:hidden border-b border-gray-800 bg-black text-xs font-medium text-gray-400">
          <button onClick={() => setActiveTab("dashboard")} className={`flex-1 py-3 text-center border-b-2 ${activeTab === "dashboard" ? "border-pink-600 text-pink-500" : "border-transparent"}`}>Dashboard</button>
          <button onClick={() => setActiveTab("add-product")} className={`flex-1 py-3 text-center border-b-2 ${activeTab === "add-product" ? "border-pink-600 text-pink-500" : "border-transparent"}`}>Add Item</button>
          <button onClick={() => setActiveTab("inventory")} className={`flex-1 py-3 text-center border-b-2 ${activeTab === "inventory" ? "border-pink-600 text-pink-500" : "border-transparent"}`}>Inventory</button>
        </div>

        <div className="p-4 md:p-8">
          {activeTab === "dashboard" && (
            <div className="bg-black border border-gray-800 p-6 rounded-xl max-w-sm">
              <p className="text-gray-400 text-sm">Total MongoDB Products</p>
              <h3 className="text-3xl font-bold text-white mt-1">{products.length}</h3>
            </div>
          )}

          {activeTab === "add-product" && (
            <div className="max-w-3xl bg-black border border-gray-800 rounded-xl p-5 md:p-8">
              <form className="space-y-6" onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-400 mb-2">Product Title</label>
                    <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full bg-gray-900 border border-gray-800 text-white rounded-lg px-4 py-3 outline-none" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">Price ($)</label>
                    <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} className="w-full bg-gray-900 border border-gray-800 text-white rounded-lg px-4 py-3 outline-none" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">Original Price ($)</label>
                    <input type="number" value={origPrice} onChange={(e) => setOrigPrice(e.target.value)} className="w-full bg-gray-900 border border-gray-800 text-white rounded-lg px-4 py-3 outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">Category</label>
                    <select value={category} onChange={(e) => setCategory(e.target.value as Category)} className="w-full bg-gray-900 border border-gray-800 text-white rounded-lg px-4 py-3 outline-none">
                      {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">Stock Quantity</label>
                    <input type="number" value={stock} onChange={(e) => setStock(e.target.value)} className="w-full bg-gray-900 border border-gray-800 text-white rounded-lg px-4 py-3 outline-none" required />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-400 mb-2">Product Image</label>
                    <div className="flex items-center gap-4">
                      <input type="file" accept="image/*" onChange={handleImageChange} className="w-full text-xs text-gray-400 cursor-pointer" />
                      {imagePreview && <img src={imagePreview} className="h-14 w-14 object-cover rounded" />}
                    </div>
                  </div>
                </div>
                <button type="submit" className="w-full bg-pink-600 text-white py-3 rounded-lg font-bold">Publish to Database</button>
              </form>
            </div>
          )}

          {activeTab === "inventory" && (
            <div className="bg-black border border-gray-800 rounded-xl overflow-hidden">
              <table className="w-full text-left text-sm text-gray-400">
                <tbody className="divide-y divide-gray-800">
                  {products.map((product) => (
                    <tr key={product.id} className="hover:bg-gray-900/50">
                      <td className="px-6 py-4"><img src={product.image} className="h-10 w-10 rounded object-cover" /></td>
                      <td className="px-6 py-4 text-white font-medium">{product.title}</td>
                      <td className="px-6 py-4">${product.price}</td>
                      <td className="px-6 py-4 flex gap-2">
                        <button onClick={() => handleDelete(product.id)} className="p-1 text-red-400"><Trash2 size={14} /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}