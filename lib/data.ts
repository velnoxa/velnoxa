export type Category = {
  slug: string
  name: string
  icon: string
  blurb: string
}

export type CakeTaste = 'Chocolaty' | 'Creamy & Velvet' | 'Fruity & Classic'

export const CAKE_TASTES: { id: CakeTaste; label: string; subtitle: string }[] = [
  { id: 'Chocolaty', label: 'Chocolaty', subtitle: 'Rich dark truffle, fudge & cocoa indulgence' },
  {
    id: 'Creamy & Velvet',
    label: 'Creamy & Velvet',
    subtitle: 'Red velvet, cream cheese & soft vanilla swirls',
  },
  {
    id: 'Fruity & Classic',
    label: 'Fruity & Classic',
    subtitle: 'Fresh pineapple, butterscotch crunch & classic sponge',
  },
]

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
  stock?: number
  taste?: CakeTaste
  flavors?: string[]
}

export const categories: Category[] = [
  {
    slug: 'cakes',
    name: 'Cakes',
    icon: 'Cake',
    blurb: 'Fresh celebration & designer cakes',
  },
  {
    slug: 'biscuits',
    name: 'Biscuits',
    icon: 'Cookie',
    blurb: 'Crispy butter, jeera & bakery cookies',
  },
  {
    slug: 'namkeen',
    name: 'Namkeen',
    icon: 'Flame',
    blurb: 'Crunchy bhujia, mixtures & snacks',
  },
  {
    slug: 'chocolate',
    name: 'Chocolate',
    icon: 'Candy',
    blurb: 'Truffles, dark bars & gift hampers',
  },
  {
    slug: 'decoration',
    name: 'Decoration Items',
    icon: 'PartyPopper',
    blurb: 'Balloons, candles, banners & toppers',
  },
]

export const products: Product[] = [
  // CAKES
  {
    id: 'cake-1',
    name: 'Belgian Dark Chocolate Truffle Cake (500g)',
    brand: 'Velnoxa Bakery',
    category: 'cakes',
    taste: 'Chocolaty',
    flavors: ['Dark Belgian Truffle', 'Choco-Chip Crunch', 'Hazelnut Choco'],
    price: 599,
    mrp: 749,
    rating: 4.9,
    reviews: 1240,
    image: '/products/cake-truffle.svg',
    badge: 'Bestseller',
    stock: 25,
    description:
      'Rich 54% dark Belgian chocolate ganache layered over soft cocoa sponge with hand-curled chocolate garnish. 100% eggless option available.',
  },
  {
    id: 'cake-5',
    name: 'Double Choco-Fudge Overload Cake (500g)',
    brand: 'Velnoxa Bakery',
    category: 'cakes',
    taste: 'Chocolaty',
    flavors: ['Double Choco Fudge', 'Molten Dark Choco', 'Oreo Chocolate'],
    price: 629,
    mrp: 799,
    rating: 4.8,
    reviews: 670,
    image: '/products/cake-choco-fudge.svg',
    badge: 'Choco Lover',
    stock: 20,
    description:
      'Triple-layer moist chocolate sponge drenched in glossy fudge drip and choco chips for true chocolate fans.',
  },
  {
    id: 'cake-2',
    name: 'Royal Red Velvet Cream Cheese Cake (500g)',
    brand: 'Velnoxa Bakery',
    category: 'cakes',
    taste: 'Creamy & Velvet',
    flavors: ['Classic Cream Cheese', 'Strawberry Velvet', 'White Choco Velvet'],
    price: 649,
    mrp: 799,
    rating: 4.8,
    reviews: 890,
    image: '/products/cake-red-velvet.svg',
    badge: 'Eggless',
    stock: 18,
    description:
      'Velvety crimson sponge finished with smooth Madagascar vanilla cream cheese frosting — perfect for birthdays & anniversaries.',
  },
  {
    id: 'cake-4',
    name: 'Pastel Unicorn Theme Party Cake (1kg)',
    brand: 'Velnoxa Studio',
    category: 'cakes',
    taste: 'Creamy & Velvet',
    flavors: ['Vanilla Funfetti', 'Strawberry Cream', 'Belgian Chocolate'],
    price: 1199,
    mrp: 1499,
    rating: 4.9,
    reviews: 540,
    image: '/products/cake-unicorn.svg',
    badge: 'Kids Favorite',
    stock: 12,
    description:
      'Hand-piped rainbow buttercream rosettes with golden horn & ears — crafted fresh for grand birthday celebrations.',
  },
  {
    id: 'cake-3',
    name: 'Fresh Pineapple Whipped Cream Cake (500g)',
    brand: 'Velnoxa Bakery',
    category: 'cakes',
    taste: 'Fruity & Classic',
    flavors: ['Fresh Pineapple', 'Mixed Fruit Cream', 'Classic Vanilla'],
    price: 499,
    mrp: 599,
    rating: 4.7,
    reviews: 1030,
    image: '/products/cake-pineapple.svg',
    stock: 30,
    description:
      'Light vanilla sponge soaked with tropical pineapple crush and topped with airy whipped cream & glazed cherries.',
  },
  {
    id: 'cake-6',
    name: 'Butterscotch Caramel Crunch Cake (500g)',
    brand: 'Velnoxa Bakery',
    category: 'cakes',
    taste: 'Fruity & Classic',
    flavors: ['Butterscotch Praline', 'Salted Caramel', 'Almond Crunch'],
    price: 529,
    mrp: 649,
    rating: 4.8,
    reviews: 790,
    image: '/products/cake-butterscotch.svg',
    badge: 'Classic Hit',
    stock: 24,
    description:
      'Soft caramel-infused sponge layered with whipped butterscotch cream and crunchy golden praline bits.',
  },

  // BISCUITS
  {
    id: 'biscuit-1',
    name: 'Royal Danish Butter Cookies Tin (400g)',
    brand: 'Velnoxa Bakehouse',
    category: 'biscuits',
    price: 299,
    mrp: 399,
    rating: 4.8,
    reviews: 760,
    image: '/products/biscuit-butter.svg',
    badge: 'Bestseller',
    stock: 45,
    description:
      'Melt-in-the-mouth pure butter swirl cookies baked to golden perfection and packed in a keepsake gift tin.',
  },
  {
    id: 'biscuit-2',
    name: 'Roasted Jeera & Ajwain Bakery Biscuits (350g)',
    brand: 'Velnoxa Bakehouse',
    category: 'biscuits',
    price: 179,
    mrp: 229,
    rating: 4.6,
    reviews: 920,
    image: '/products/biscuit-jeera.svg',
    stock: 60,
    description:
      'Crisp, savory tea-time biscuits infused with roasted cumin seeds and subtle flaky salt.',
  },
  {
    id: 'biscuit-3',
    name: 'Double Choco-Chip Crunch Cookies (250g)',
    brand: 'Velnoxa Bakehouse',
    category: 'biscuits',
    price: 219,
    mrp: 279,
    rating: 4.7,
    reviews: 680,
    image: '/products/biscuit-choco-chip.svg',
    badge: 'Trending',
    stock: 40,
    description:
      'Loaded with dark and milk chocolate chunks inside a crisp, buttery brown-sugar cookie base.',
  },
  {
    id: 'biscuit-4',
    name: 'Honey Almond & Oats Biscotti (300g)',
    brand: 'Velnoxa Bakehouse',
    category: 'biscuits',
    price: 259,
    mrp: 329,
    rating: 4.5,
    reviews: 410,
    image: '/products/biscuit-almond.svg',
    stock: 35,
    description:
      'Twice-baked crunchy almond and rolled-oats biscotti lightly sweetened with wildflower honey.',
  },

  // NAMKEEN
  {
    id: 'namkeen-1',
    name: 'Bikaneri Crispy Sev Bhujia (400g)',
    brand: 'Velnoxa Snacks',
    category: 'namkeen',
    price: 149,
    mrp: 199,
    rating: 4.8,
    reviews: 1580,
    image: '/products/namkeen-bhujia.svg',
    badge: 'Bestseller',
    stock: 80,
    description:
      'Authentic spicy moth-bean & gram-flour bhujia with traditional aromatic spices — ideal for parties and evening chai.',
  },
  {
    id: 'namkeen-2',
    name: 'Royal Kaju Badam Navratan Mixture (400g)',
    brand: 'Velnoxa Snacks',
    category: 'namkeen',
    price: 249,
    mrp: 319,
    rating: 4.7,
    reviews: 840,
    image: '/products/namkeen-kaju-mix.svg',
    badge: 'Top Rated',
    stock: 50,
    description:
      'Rich festive mixture packed with roasted cashews, almonds, crisp sev, boondi, and tangy spices.',
  },
  {
    id: 'namkeen-3',
    name: 'Masala Butter Chakli & Mathri Pack (350g)',
    brand: 'Velnoxa Snacks',
    category: 'namkeen',
    price: 189,
    mrp: 240,
    rating: 4.6,
    reviews: 510,
    image: '/products/namkeen-chakli.svg',
    stock: 40,
    description:
      'Spiral crunchy butter chakli paired with flaky ajwain mathri — fresh batch made daily.',
  },
  {
    id: 'namkeen-4',
    name: 'Classic Salted Moong Dal Crunch (400g)',
    brand: 'Velnoxa Snacks',
    category: 'namkeen',
    price: 159,
    mrp: 199,
    rating: 4.5,
    reviews: 730,
    image: '/products/namkeen-moong-dal.svg',
    stock: 65,
    description:
      'Light, golden-fried split moong dal lightly seasoned with rock salt for guilt-free munching.',
  },

  // CHOCOLATE
  {
    id: 'choc-1',
    name: 'Assorted Belgian Praline Truffle Box (16 pcs)',
    brand: 'Velnoxa Chocolatier',
    category: 'chocolate',
    price: 549,
    mrp: 699,
    rating: 4.9,
    reviews: 950,
    image: '/products/choc-truffle-box.svg',
    badge: 'Gift Pick',
    stock: 30,
    description:
      'Sixteen handcrafted chocolate truffles in hazelnut, dark ganache, salted caramel, and roasted almond flavors.',
  },
  {
    id: 'choc-2',
    name: '70% Dark Roasted Almond Chocolate Bar (150g)',
    brand: 'Velnoxa Chocolatier',
    category: 'chocolate',
    price: 229,
    mrp: 299,
    rating: 4.7,
    reviews: 620,
    image: '/products/choc-dark-bar.svg',
    stock: 55,
    description:
      'Single-origin 70% dark cocoa bar studded with whole caramelized California almonds.',
  },
  {
    id: 'choc-3',
    name: 'Golden Hazelnut Wafer Chocolate Balls (12 pcs)',
    brand: 'Velnoxa Chocolatier',
    category: 'chocolate',
    price: 399,
    mrp: 499,
    rating: 4.8,
    reviews: 1120,
    image: '/products/choc-hazelnut.svg',
    badge: 'Bestseller',
    stock: 42,
    description:
      'Crisp hazelnut wafer spheres filled with velvety gianduja cream and coated in milk chocolate & crushed nuts.',
  },
  {
    id: 'choc-4',
    name: 'Luxury Celebration Chocolate Gift Hamper',
    brand: 'Velnoxa Chocolatier',
    category: 'chocolate',
    price: 899,
    mrp: 1199,
    rating: 4.9,
    reviews: 470,
    image: '/products/choc-hamper.svg',
    badge: 'Deal of the Day',
    stock: 20,
    description:
      'Ribbon-tied festive hamper with dark bars, praline truffles, and chocolate-coated almonds.',
  },

  // DECORATION ITEMS
  {
    id: 'decor-1',
    name: 'Rose Gold & Ivory Balloon Arch Kit (75 pcs)',
    brand: 'Velnoxa Decor',
    category: 'decoration',
    price: 399,
    mrp: 599,
    rating: 4.8,
    reviews: 1340,
    image: '/products/decor-balloon-arch.svg',
    badge: 'Bestseller',
    stock: 70,
    description:
      'Complete DIY balloon garland kit with metallic rose gold, pearl white & confetti balloons plus arch strip and glue dots.',
  },
  {
    id: 'decor-2',
    name: 'Metallic Gold "HAPPY BIRTHDAY" Foil Banner + Stars',
    brand: 'Velnoxa Decor',
    category: 'decoration',
    price: 249,
    mrp: 349,
    rating: 4.7,
    reviews: 880,
    image: '/products/decor-foil-banner.svg',
    stock: 90,
    description:
      '16-inch self-sealing gold mylar foil letter balloons with 4 star balloons, curling ribbon, and inflation straw.',
  },
  {
    id: 'decor-3',
    name: 'Smokeless Golden Sparkler & Spiral Candles (Pack of 8)',
    brand: 'Velnoxa Decor',
    category: 'decoration',
    price: 149,
    mrp: 199,
    rating: 4.7,
    reviews: 1050,
    image: '/products/decor-sparkler.svg',
    badge: 'Party Must-Have',
    stock: 120,
    description:
      'Low-smoke golden fountain sparkler paired with tall metallic spiral candles for an unforgettable cake cutting.',
  },
  {
    id: 'decor-4',
    name: 'Confetti Party Poppers & Gold Cake Topper Combo',
    brand: 'Velnoxa Decor',
    category: 'decoration',
    price: 299,
    mrp: 449,
    rating: 4.8,
    reviews: 640,
    image: '/products/decor-popper-props.svg',
    badge: 'Combo Deal',
    stock: 55,
    description:
      '2 metallic confetti cannons + mirror gold Happy Birthday acrylic cake topper + 12 photo booth props.',
  },
]

export function formatPrice(value: number) {
  return '₹' + value.toLocaleString('en-IN')
}

export function discountPercent(price: number, mrp: number) {
  if (!mrp || mrp <= price) return 0
  return Math.round(((mrp - price) / mrp) * 100)
}

export function normalizeCategorySlug(cat: string) {
  const clean = (cat || '').toLowerCase().replace(/[^a-z0-9]/g, '')
  if (clean.includes('cake')) return 'cakes'
  if (clean.includes('biscuit') || clean.includes('cookie')) return 'biscuits'
  if (clean.includes('namkeen') || clean.includes('snack')) return 'namkeen'
  if (clean.includes('choc')) return 'chocolate'
  if (clean.includes('decor') || clean.includes('party') || clean.includes('balloon')) return 'decoration'
  return clean
}

export function getProduct(id: string) {
  return products.find((p) => p.id === id)
}

export function getProductsByCategory(slug: string, list: Product[] = products) {
  const target = normalizeCategorySlug(slug)
  return list.filter((p) => normalizeCategorySlug(p.category) === target)
}
