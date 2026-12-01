import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Plus_Jakarta_Sans } from 'next/font/google'
import { StoreProvider } from '@/components/store-provider'
import { MobileBottomNav } from '@/components/mobile-bottom-nav'
import { PwaInstallBanner } from '@/components/pwa-install-banner'
import './globals.css'

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
})

export const metadata: Metadata = {
  title: 'Velnoxa — Cake & Decoration Hub',
  description:
    'Velnoxa - Cake & Decoration Hub. Shop fresh Cakes, Biscuits, Namkeen, Chocolates and Party Decoration Items with fast delivery.',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Velnoxa',
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#1b1416',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${jakarta.variable} bg-background`}>
      <body className="font-sans antialiased pb-16 md:pb-0">
        <StoreProvider>
          <PwaInstallBanner />
          {children}
          <MobileBottomNav />
        </StoreProvider>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
