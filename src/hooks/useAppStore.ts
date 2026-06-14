import { create } from 'zustand'
import { Country, Product } from '../types'

interface AppStore {
  currentCountry: Country | null
  setCurrentCountry: (country: Country | null) => void

  selectedProduct: Product
  setSelectedProduct: (product: Product) => void

  language: 'en' | 'ur'
  setLanguage: (lang: 'en' | 'ur') => void

  darkMode: boolean
  setDarkMode: (dark: boolean) => void

  currencyOverride: string | null
  setCurrencyOverride: (currency: string | null) => void

  stalePriceWarning: boolean
  setStalePriceWarning: (stale: boolean) => void

  lastLiveDataUpdate: string | null
  setLastLiveDataUpdate: (time: string | null) => void
}

export const useAppStore = create<AppStore>((set) => ({
  currentCountry: null,
  setCurrentCountry: (country) => set({ currentCountry: country }),

  selectedProduct: 'petrol',
  setSelectedProduct: (product) => set({ selectedProduct: product }),

  language: (localStorage.getItem('barrelwatch_language') as 'en' | 'ur') || 'en',
  setLanguage: (lang) => {
    localStorage.setItem('barrelwatch_language', lang)
    set({ language: lang })
  },

  darkMode: localStorage.getItem('barrelwatch_dark_mode') === 'true',
  setDarkMode: (dark) => {
    localStorage.setItem('barrelwatch_dark_mode', String(dark))
    set({ darkMode: dark })
  },

  currencyOverride: localStorage.getItem('barrelwatch_currency_override'),
  setCurrencyOverride: (currency) => {
    if (currency) {
      localStorage.setItem('barrelwatch_currency_override', currency)
    } else {
      localStorage.removeItem('barrelwatch_currency_override')
    }
    set({ currencyOverride: currency })
  },

  stalePriceWarning: false,
  setStalePriceWarning: (stale) => set({ stalePriceWarning: stale }),

  lastLiveDataUpdate: null,
  setLastLiveDataUpdate: (time) => set({ lastLiveDataUpdate: time }),
}))
