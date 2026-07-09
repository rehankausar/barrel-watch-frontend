import { AlertCircle } from 'lucide-react'

interface ErrorStateProps {
  title: string
  detail?: string
  extra?: React.ReactNode
  retryLabel: string
  onRetry: () => void
  isRTL?: boolean
}

export const ErrorState = ({ title, detail, extra, retryLabel, onRetry, isRTL }: ErrorStateProps) => (
  <div className="flex items-center justify-center min-h-screen p-6" dir={isRTL ? 'rtl' : 'ltr'}>
    <div className="text-center max-w-xs">
      <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
      <p className="text-slate-800 dark:text-slate-200 font-semibold text-lg">{title}</p>
      {extra}
      {detail && <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">{detail}</p>}
      <button
        onClick={onRetry}
        className="mt-5 px-5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium text-sm transition-colors"
      >
        {retryLabel}
      </button>
    </div>
  </div>
)
