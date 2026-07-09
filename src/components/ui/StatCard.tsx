import { ReactNode } from 'react'

type Tone = 'default' | 'success' | 'danger' | 'muted'

const TONE_VALUE_CLASS: Record<Tone, string> = {
  default: 'text-slate-900 dark:text-white',
  success: 'text-green-600 dark:text-green-400',
  danger: 'text-red-600 dark:text-red-400',
  muted: 'text-slate-500 dark:text-slate-400',
}

interface StatCardProps {
  label: string
  value: string
  sub?: string
  tone?: Tone
  icon?: ReactNode
  size?: 'md' | 'lg'
  onClick?: () => void
}

export const StatCard = ({ label, value, sub, tone = 'default', icon, size = 'md', onClick }: StatCardProps) => {
  const Wrapper = onClick ? 'button' : 'div'
  return (
    <Wrapper
      onClick={onClick}
      className={`bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-soft text-left w-full ${onClick ? 'active:scale-[0.98] transition-transform' : ''}`}
    >
      <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
        {icon}
        <p className="text-xs font-medium">{label}</p>
      </div>
      <p className={`font-bold mt-1.5 tabular-nums ${size === 'lg' ? 'text-3xl' : 'text-xl'} ${TONE_VALUE_CLASS[tone]}`}>
        {value}
      </p>
      {sub && <p className="text-xs text-slate-400 mt-1">{sub}</p>}
    </Wrapper>
  )
}
