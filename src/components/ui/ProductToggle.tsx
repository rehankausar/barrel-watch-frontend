import { Product } from '../../types'
import { productLabel, productIcon } from '../../utils/product'

interface ProductToggleProps {
  products: Product[]
  selected: Product
  onChange: (p: Product) => void
}

export const ProductToggle = ({ products, selected, onChange }: ProductToggleProps) => (
  <div className="flex gap-1.5 bg-slate-100 dark:bg-slate-800 p-1.5 rounded-2xl overflow-x-auto">
    {products.map((p) => {
      const Icon = productIcon(p)
      const active = selected === p
      return (
        <button
          key={p}
          onClick={() => onChange(p)}
          className={`flex-1 min-w-[72px] flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl font-medium text-sm min-h-[44px] transition-all whitespace-nowrap ${
            active ? 'bg-red-600 text-white shadow-soft' : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          <Icon className="w-4 h-4 flex-shrink-0" />
          {productLabel(p)}
        </button>
      )
    })}
  </div>
)
