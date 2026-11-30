import { Fuel, Droplet, Plane, Flame, Container, LucideIcon } from 'lucide-react'
import { Product } from '../types'

export const PRODUCT_LABELS: Record<Product, string> = {
  petrol:   'Petrol',
  diesel:   'Diesel',
  jet_fuel: 'Jet Fuel',
  kerosene: 'Kerosene',
  lpg:      'LPG',
}

export const PRODUCT_ICONS: Record<Product, LucideIcon> = {
  petrol:   Fuel,
  diesel:   Droplet,
  jet_fuel: Plane,
  kerosene: Flame,
  lpg:      Container,
}

export const productLabel = (p: Product): string => PRODUCT_LABELS[p] ?? p
export const productIcon = (p: Product): LucideIcon => PRODUCT_ICONS[p] ?? Fuel

/** LPG is priced per kilogram in Pakistan; every other product is per litre. */
export const productUnit = (p: Product): 'L' | 'kg' => (p === 'lpg' ? 'kg' : 'L')
