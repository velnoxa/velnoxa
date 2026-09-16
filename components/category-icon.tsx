'use client'

import {
  Smartphone,
  Shirt,
  Sofa,
  Sparkles,
  WashingMachine,
  Headphones,
  Gamepad2,
  Watch,
  Camera,
  Dumbbell,
  Backpack,
  ShoppingBasket,
  type LucideIcon,
} from 'lucide-react'

const map: Record<string, LucideIcon> = {
  Smartphone,
  Shirt,
  Sofa,
  Sparkles,
  WashingMachine,
  Headphones,
  Gamepad2,
  Watch,
  Camera,
  Dumbbell,
  Backpack,
  ShoppingBasket,
}

export function CategoryIcon({ name, className }: { name: string; className?: string }) {
  const Icon = map[name] ?? ShoppingBasket
  return <Icon className={className} aria-hidden="true" />
}
