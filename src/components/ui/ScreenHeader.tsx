import { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

interface ScreenHeaderProps {
  title: string
  subtitle?: string
  right?: ReactNode
  /** Renders a back affordance — the app has no nav bar to fall back on. */
  backTo?: string
  backLabel?: string
}

export const ScreenHeader = ({ title, subtitle, right, backTo, backLabel }: ScreenHeaderProps) => (
  <div className="relative bg-slate-950 text-white px-5 pt-safe-6 pb-7 rounded-b-3xl overflow-hidden">
    <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-red-600 via-red-500 to-red-600" />
    {backTo && (
      <Link
        to={backTo}
        className="inline-flex items-center gap-1.5 text-xs text-slate-300 mb-3 min-h-[36px] active:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
        {backLabel}
      </Link>
    )}
    <div className="flex items-start justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        {subtitle && <p className="text-slate-400 text-sm mt-1">{subtitle}</p>}
      </div>
      {right && <div className="flex-shrink-0">{right}</div>}
    </div>
  </div>
)
