import { Suspense } from 'react'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { SearchResults } from '@/components/search-results'

export default function SearchPage() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-4 py-6">
        <Suspense fallback={<p className="text-muted-foreground">Loading…</p>}>
          <SearchResults />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  )
}
