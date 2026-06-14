import { Product } from '../types'

export const PRODUCT_LABELS: Record<Product, string> = {
  petrol:   'Petrol',
  diesel:   'Diesel',
  jet_fuel: 'Jet Fuel',
  kerosene: 'Kerosene',
  lpg:      'LPG',
}

export const productLabel = (p: Product): string => PRODUCT_LABELS[p] ?? p
