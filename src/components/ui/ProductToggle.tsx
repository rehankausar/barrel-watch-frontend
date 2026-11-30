import { useTranslation } from 'react-i18next'
import { Product } from '../../types'
import { productLabel, productIcon } from '../../utils/product'

interface ProductToggleProps {
  products: Product[]
  selected: Product
  onChange: (p: Product) => void
  /** 'dark' is for use inside the slate-950 hero, 'light' for the page body. */
  variant?: 'light' | 'dark'
}

export const ProductToggle = ({ products, selected, onChange, variant = 'light' }: ProductToggleProps) => {
  const { t } = useTranslation()
  const dark = variant === 'dark'

  return (
    <div
      role="tablist"
      className={`flex flex-wrap gap-1 p-1 rounded-2xl ${dark ? 'bg-white/10' : 'bg-slate-100 dark:bg-slate-800'}`}
    >
      {products.map((p) => {
        const Icon = productIcon(p)
        const active = selected === p
        return (
          <button
            key={p}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(p)}
            className={`flex-1 min-w-[92px] flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl font-medium text-sm min-h-[44px] transition-all whitespace-nowrap ${
              active
                ? dark
                  ? 'bg-white text-slate-900 shadow-soft'
                  : 'bg-red-600 text-white shadow-soft'
                : dark
                  ? 'text-slate-300 active:bg-white/5'
                  : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <Icon className="w-4 h-4 flex-shrink-0" />
            {t(`home.${p}`, productLabel(p))}
          </button>
        )
      })}
    </div>
  )
}
