import Link from 'next/link'

const columns = [
  {
    title: 'Shop',
    links: [
      { label: 'Cakes', href: '/category/cakes' },
      { label: 'Biscuits', href: '/category/biscuits' },
      { label: 'Namkeen', href: '/category/namkeen' },
      { label: 'Chocolate', href: '/category/chocolate' },
      { label: 'Decoration Items', href: '/category/decoration' },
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
    title: 'Delivery & Pay',
    links: [
      { label: '0–3 km Free (Min ₹199)', href: '/checkout' },
      { label: '3–10 km Slab Delivery', href: '/checkout' },
      { label: '50% Advance / Full Pay', href: '/checkout' },
      { label: 'Admin Hub', href: '/admin' },
    ],
  },
  {
    title: 'Store Address',
    links: [
      { label: 'Modhu Ka Purva Mod', href: '/' },
      { label: 'Makanpur, Bhilwal', href: '/' },
      { label: 'Barabanki, UP - 225126', href: '/' },
      { label: '10 km Local Delivery', href: '/' },
    ],
  },
]

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-border bg-card">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-4 py-12 md:grid-cols-5">
        <div className="col-span-2 md:col-span-1">
          <div className="flex items-center gap-2.5">
            <span className="flex size-9 items-center justify-center rounded-lg bg-primary font-bold text-primary-foreground">
              V
            </span>
            <div>
              <span className="block text-xl font-extrabold leading-tight text-foreground">
                Velnoxa
              </span>
              <span className="block text-[11px] font-medium text-primary">
                Velnoxa - Cake &amp; Decoration Hub
              </span>
            </div>
          </div>
          <p className="mt-3 text-sm text-muted-foreground">
            Modhu Ka Purva Mod, Makanpur, Bhilwal, Barabanki (225126). Delivering within 10 km.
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
          © {new Date().getFullYear()} Velnoxa — Cake &amp; Decoration Hub, Bhilwal, Barabanki.
        </p>
      </div>
    </footer>
  )
}
