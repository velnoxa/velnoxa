'use client'

import {
  Cake,
  Cookie,
  Flame,
  Candy,
  PartyPopper,
  ShoppingBasket,
  type LucideIcon,
} from 'lucide-react'

const map: Record<string, LucideIcon> = {
  Cake,
  Cookie,
  Flame,
  Candy,
  PartyPopper,
}

export function CategoryIcon({ name, className }: { name: string; className?: string }) {
  const Icon = map[name] ?? ShoppingBasket
  return <Icon className={className} aria-hidden="true" />
}
