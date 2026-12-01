import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Velnoxa — Cake & Decoration Hub',
    short_name: 'Velnoxa',
    description:
      'Order fresh Cakes, Biscuits, Namkeen, Chocolates & Party Decoration Items on mobile, tablet, laptop & PC.',
    start_url: '/',
    display: 'standalone',
    background_color: '#1b1416',
    theme_color: '#e11d48',
    orientation: 'portrait-primary',
    icons: [
      {
        src: '/apple-icon.png',
        sizes: '180x180',
        type: 'image/png',
      },
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
    ],
  }
}
