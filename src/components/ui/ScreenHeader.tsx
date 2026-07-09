import { ReactNode } from 'react'

interface ScreenHeaderProps {
  title: string
  subtitle?: string
  right?: ReactNode
}

export const ScreenHeader = ({ title, subtitle, right }: ScreenHeaderProps) => (
  <div className="relative bg-slate-950 text-white px-5 pt-6 pb-7 rounded-b-3xl overflow-hidden">
    <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-red-600 via-red-500 to-red-600" />
    <div className="flex items-start justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        {subtitle && <p className="text-slate-400 text-sm mt-1">{subtitle}</p>}
      </div>
      {right && <div className="flex-shrink-0">{right}</div>}
    </div>
  </div>
)
