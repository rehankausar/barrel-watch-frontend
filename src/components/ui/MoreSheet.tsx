import { Link } from 'react-router-dom'
import { Sliders, Settings, Info, X, LucideIcon } from 'lucide-react'

interface MoreSheetProps {
  open: boolean
  onClose: () => void
}

const MORE_ITEMS: { label: string; path: string; icon: LucideIcon; desc: string }[] = [
  { label: 'What-If Simulator', path: '/simulator', icon: Sliders, desc: 'Model pump price at any barrel price' },
  { label: 'Settings', path: '/settings', icon: Settings, desc: 'Country, language, currency, theme' },
  { label: 'About', path: '/about', icon: Info, desc: 'Methodology, sources, disclaimer' },
]

export const MoreSheet = ({ open, onClose }: MoreSheetProps) => {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="absolute bottom-0 left-0 right-0 bg-white dark:bg-slate-800 rounded-t-3xl p-4 pb-8 shadow-soft-lg">
        <div className="flex items-center justify-between mb-3">
          <div className="w-10" />
          <div className="w-10 h-1 rounded-full bg-slate-200 dark:bg-slate-600" />
          <button onClick={onClose} className="w-10 h-10 flex items-center justify-center text-slate-400">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="space-y-1">
          {MORE_ITEMS.map((item) => {
            const Icon = item.icon
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={onClose}
                className="flex items-center gap-3 p-3 rounded-2xl min-h-[44px] hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
              >
                <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-700 flex items-center justify-center flex-shrink-0">
                  <Icon className="w-5 h-5 text-slate-600 dark:text-slate-300" />
                </div>
                <div>
                  <p className="font-medium text-slate-900 dark:text-white text-sm">{item.label}</p>
                  <p className="text-xs text-slate-400">{item.desc}</p>
                </div>
              </Link>
            )
          })}
        </div>
      </div>
    </div>
  )
}
