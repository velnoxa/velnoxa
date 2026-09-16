export type Category = {
  slug: string
  name: string
  icon: string
  blurb: string
}

export type Product = {
  id: string
  name: string
  brand: string
  category: string
  price: number
  mrp: number
  rating: number
  reviews: number
  image: string
  badge?: string
  description: string
}

export const categories: Category[] = [
  { slug: 'electronics', name: 'Electronics', icon: 'Smartphone', blurb: 'Phones, laptops & gadgets' },
  { slug: 'fashion', name: 'Fashion', icon: 'Shirt', blurb: 'Trending styles for all' },
  { slug: 'home', name: 'Home & Living', icon: 'Sofa', blurb: 'Furniture & decor' },
  { slug: 'beauty', name: 'Beauty', icon: 'Sparkles', blurb: 'Makeup & skincare' },
  { slug: 'appliances', name: 'Appliances', icon: 'WashingMachine', blurb: 'Kitchen & home appliances' },
  { slug: 'audio', name: 'Audio', icon: 'Headphones', blurb: 'Headphones & speakers' },
  { slug: 'gaming', name: 'Gaming', icon: 'Gamepad2', blurb: 'Consoles & accessories' },
  { slug: 'watches', name: 'Watches', icon: 'Watch', blurb: 'Smart & analog watches' },
  { slug: 'cameras', name: 'Cameras', icon: 'Camera', blurb: 'Capture every moment' },
  { slug: 'sports', name: 'Sports', icon: 'Dumbbell', blurb: 'Fitness & outdoors' },
  { slug: 'bags', name: 'Bags', icon: 'Backpack', blurb: 'Backpacks & luggage' },
  { slug: 'grocery', name: 'Grocery', icon: 'ShoppingBasket', blurb: 'Daily essentials' },
]

export const products: Product[] = [
  {
    id: 'p1',
    name: 'Velnoxa Pulse Wireless Headphones',
    brand: 'Velnoxa',
    category: 'audio',
    price: 4999,
    mrp: 9999,
    rating: 4.6,
    reviews: 2841,
    image: '/products/headphones.png',
    badge: 'Bestseller',
    description:
      'Immersive active noise cancellation, 40-hour battery life, and plush memory-foam earcups for all-day comfort.',
  },
  {
    id: 'p2',
    name: 'Nexus 5G Smartphone (256GB)',
    brand: 'Nexus',
    category: 'electronics',
    price: 32999,
    mrp: 44999,
    rating: 4.5,
    reviews: 5120,
    image: '/products/smartphone.png',
    badge: 'Deal of the Day',
    description:
      'A stunning 6.7" AMOLED display, triple 108MP camera system, and blazing-fast 5G performance.',
  },
  {
    id: 'p3',
    name: 'ProBook Ultra 14 Laptop',
    brand: 'ProBook',
    category: 'electronics',
    price: 68999,
    mrp: 89999,
    rating: 4.7,
    reviews: 1290,
    image: '/products/laptop.png',
    description:
      'Featherlight aluminium body, 16GB RAM, 512GB SSD and a 14" retina-class display for work and play.',
  },
  {
    id: 'p4',
    name: 'StreetRun Air Sneakers',
    brand: 'StreetRun',
    category: 'fashion',
    price: 2499,
    mrp: 4999,
    rating: 4.3,
    reviews: 3410,
    image: '/products/sneakers.png',
    badge: 'Trending',
    description:
      'Breathable knit upper with responsive cushioning — engineered for the street and the gym alike.',
  },
  {
    id: 'p5',
    name: 'Velnoxa FitWatch Pro',
    brand: 'Velnoxa',
    category: 'watches',
    price: 6999,
    mrp: 12999,
    rating: 4.4,
    reviews: 1870,
    image: '/products/watch.png',
    description:
      'AMOLED always-on display, SpO2 & heart-rate tracking, 100+ sport modes and 10-day battery.',
  },
  {
    id: 'p6',
    name: 'Everyday Cotton Crew Tee',
    brand: 'Urban Loom',
    category: 'fashion',
    price: 799,
    mrp: 1499,
    rating: 4.2,
    reviews: 6240,
    image: '/products/tshirt.png',
    description: 'Premium combed-cotton tee with a relaxed fit and a soft, breathable finish.',
  },
  {
    id: 'p7',
    name: 'Cloud Comfort 3-Seater Sofa',
    brand: 'HomeNest',
    category: 'home',
    price: 24999,
    mrp: 39999,
    rating: 4.5,
    reviews: 640,
    image: '/products/sofa.png',
    badge: 'Top Rated',
    description: 'Deep-seated 3-seater with high-resilience foam and a stain-resistant fabric finish.',
  },
  {
    id: 'p8',
    name: 'Velvet Matte Lipstick Set',
    brand: 'Blush Co.',
    category: 'beauty',
    price: 1299,
    mrp: 2499,
    rating: 4.6,
    reviews: 4120,
    image: '/products/lipstick.png',
    badge: 'Bestseller',
    description: 'A curated set of 6 long-wear matte shades, cruelty-free and enriched with vitamin E.',
  },
  {
    id: 'p9',
    name: 'TurboBlend Pro Mixer Grinder',
    brand: 'KitchenX',
    category: 'appliances',
    price: 3499,
    mrp: 5999,
    rating: 4.3,
    reviews: 980,
    image: '/products/blender.png',
    description: '1000W copper motor with 3 stainless-steel jars for effortless blending and grinding.',
  },
  {
    id: 'p10',
    name: 'Voyager 30L Travel Backpack',
    brand: 'Voyager',
    category: 'bags',
    price: 1999,
    mrp: 3999,
    rating: 4.5,
    reviews: 2210,
    image: '/products/backpack.png',
    description: 'Water-resistant 30L pack with a padded laptop sleeve and USB charging port.',
  },
  {
    id: 'p11',
    name: 'OptiShot 4K Mirrorless Camera',
    brand: 'OptiShot',
    category: 'cameras',
    price: 54999,
    mrp: 74999,
    rating: 4.7,
    reviews: 520,
    image: '/products/camera.png',
    badge: 'Premium',
    description: '24MP sensor, 4K/60fps video and in-body stabilisation in a compact travel-ready body.',
  },
  {
    id: 'p12',
    name: 'NovaPlay Gaming Console',
    brand: 'NovaPlay',
    category: 'gaming',
    price: 39999,
    mrp: 49999,
    rating: 4.8,
    reviews: 3300,
    image: '/products/console.png',
    badge: 'Hot',
    description: 'Next-gen 4K gaming with ultra-fast SSD load times and a haptic-feedback controller.',
  },
]

export function formatPrice(value: number) {
  return '₹' + value.toLocaleString('en-IN')
}

export function discountPercent(price: number, mrp: number) {
  return Math.round(((mrp - price) / mrp) * 100)
}

export function getProduct(id: string) {
  return products.find((p) => p.id === id)
}

export function getProductsByCategory(slug: string) {
  return products.filter((p) => p.category === slug)
}
