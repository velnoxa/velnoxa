import Link from 'next/link'

const columns = [
  {
    title: 'Shop',
    links: [
      { label: 'Electronics', href: '/category/electronics' },
      { label: 'Fashion', href: '/category/fashion' },
      { label: 'Home & Living', href: '/category/home' },
      { label: 'Beauty', href: '/category/beauty' },
    ],
  },
  {
    title: 'Account',
    links: [
      { label: 'Profile', href: '/profile' },
      { label: 'Orders', href: '/orders' },
      { label: 'Wishlist', href: '/wishlist' },
      { label: 'Cart', href: '/cart' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About Velnoxa', href: '/' },
      { label: 'Careers', href: '/' },
      { label: 'Press', href: '/' },
      { label: 'Contact', href: '/' },
    ],
  },
  {
    title: 'Help',
    links: [
      { label: 'Payments', href: '/' },
      { label: 'Shipping', href: '/' },
      { label: 'Returns', href: '/' },
      { label: 'FAQ', href: '/' },
    ],
  },
]

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-border bg-card">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-4 py-12 md:grid-cols-5">
        <div className="col-span-2 md:col-span-1">
          <div className="flex items-center gap-2">
            <span className="flex size-9 items-center justify-center rounded-lg bg-primary font-bold text-primary-foreground">
              V
            </span>
            <span className="text-xl font-extrabold text-foreground">Velnoxa</span>
          </div>
          <p className="mt-3 text-sm text-muted-foreground">
            Shop everything you love — delivered fast, at prices that make you smile.
          </p>
        </div>
        {columns.map((col) => (
          <div key={col.title}>
            <h4 className="text-sm font-semibold text-foreground">{col.title}</h4>
            <ul className="mt-3 space-y-2">
              {col.links.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground transition hover:text-primary"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-border py-5">
        <p className="mx-auto max-w-7xl px-4 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} Velnoxa. Built for demo purposes. All products are illustrative.
        </p>
      </div>
    </footer>
  )
}
