// Roman Urdu has no Intl locale; its dates read naturally in English month
// names ("16 Nov 2026"), which is also how they're written day to day.
const localeFor = (lang: string) => (lang === 'ur' ? 'ur-PK' : 'en-GB')

const romanRelative = (minutes: number): string | null => {
  if (minutes < 1) return 'abhi abhi'
  if (minutes < 60) return `${minutes} minute pehle`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return hours === 1 ? '1 ghanta pehle' : `${hours} ghante pehle`
  return null
}

const parse = (iso: string | null | undefined): Date | null => {
  if (!iso) return null
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? null : d
}

/**
 * Freshness stamp: relative ("2 hours ago") inside a day, absolute date beyond
 * that. Falls back to English formatting if the runtime lacks the Urdu locale.
 */
export const formatUpdated = (iso: string | null | undefined, lang: string): string => {
  const d = parse(iso)
  if (!d) return '—'

  const minutes = Math.max(0, Math.round((Date.now() - d.getTime()) / 60000))
  if (lang === 'roman') {
    return romanRelative(minutes) ?? d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
  }
  try {
    const locale = localeFor(lang)
    const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' })
    if (minutes < 60) return rtf.format(-minutes, 'minute')
    const hours = Math.round(minutes / 60)
    if (hours < 24) return rtf.format(-hours, 'hour')
    return d.toLocaleDateString(locale, { day: 'numeric', month: 'short' })
  } catch {
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
  }
}

export const formatDate = (iso: string | null | undefined, lang: string): string => {
  const d = parse(iso)
  if (!d) return '—'
  try {
    return d.toLocaleDateString(localeFor(lang), { day: 'numeric', month: 'short', year: 'numeric' })
  } catch {
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
  }
}
