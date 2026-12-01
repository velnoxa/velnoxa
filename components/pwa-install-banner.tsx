'use client'

import { useEffect, useState } from 'react'
import { Download, X } from 'lucide-react'

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export function PwaInstallBanner() {
  const [promptEvent, setPromptEvent] = useState<BeforeInstallPromptEvent | null>(null)
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    try {
      if (sessionStorage.getItem('velnoxa_install_dismissed') === '1') {
        setDismissed(true)
        return
      }
    } catch {}

    const handler = (e: Event) => {
      e.preventDefault()
      setPromptEvent(e as BeforeInstallPromptEvent)
    }
    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  if (!promptEvent || dismissed) return null

  const handleInstall = async () => {
    await promptEvent.prompt()
    await promptEvent.userChoice
    setPromptEvent(null)
  }

  const handleDismiss = () => {
    setDismissed(true)
    try {
      sessionStorage.setItem('velnoxa_install_dismissed', '1')
    } catch {}
  }

  return (
    <div className="border-b border-primary/30 bg-primary/10 px-4 py-2 text-xs text-foreground">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
        <p className="truncate font-medium">
          Install <strong>Velnoxa - Cake &amp; Decoration Hub</strong> as a Web App on your device!
        </p>
        <div className="flex shrink-0 items-center gap-2">
          <button
            onClick={handleInstall}
            className="flex items-center gap-1 rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground"
          >
            <Download className="size-3.5" /> Install App
          </button>
          <button
            onClick={handleDismiss}
            aria-label="Dismiss install banner"
            className="p-1 text-muted-foreground hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        </div>
      </div>
    </div>
  )
}
