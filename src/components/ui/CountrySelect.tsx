import { ChevronDown, Globe } from 'lucide-react'
import { Country } from '../../types'

interface CountrySelectProps {
  countries: Country[]
  selected: Country | null
  onChange: (country: Country) => void
  label: string
}

/**
 * Pill-styled native <select> — keeps the OS picker (best on mobile) while the
 * visible chip matches the hero, and costs no extra screen or sheet.
 */
export const CountrySelect = ({ countries, selected, onChange, label }: CountrySelectProps) => (
  <div className="relative flex-shrink-0">
    <div className="flex items-center gap-1 pl-2.5 pr-2 py-2 rounded-full bg-white/10 text-xs font-medium min-h-[36px]">
      <Globe className="w-3.5 h-3.5 flex-shrink-0 text-slate-300" />
      <span className="max-w-[104px] truncate">{selected?.name ?? '—'}</span>
      <ChevronDown className="w-3 h-3 flex-shrink-0 text-slate-400" />
    </div>
    <select
      aria-label={label}
      value={selected?.code ?? ''}
      onChange={(e) => {
        const next = countries.find((c) => c.code === e.target.value)
        if (next) onChange(next)
      }}
      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer text-slate-900"
    >
      {countries.map((c) => (
        <option key={c.code} value={c.code}>
          {c.name}
        </option>
      ))}
    </select>
  </div>
)
