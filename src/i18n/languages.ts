/**
 * The three ways BarrelWatch can be read:
 * - ur:    Urdu script (RTL), everyday wording — common English loanwords like
 *          "ریٹ", "نوٹیفکیشن", "ٹیکس" instead of bookish Urdu.
 * - roman: the same everyday Urdu in Latin script ("Aaj ka pump rate"), LTR —
 *          how most people actually text in Pakistan.
 * - en:    English.
 */
export const LANGUAGES = ['ur', 'roman', 'en'] as const

export type Language = (typeof LANGUAGES)[number]

/** Each label is written in its own language so anyone can find theirs. */
export const LANGUAGE_LABELS: Record<Language, string> = {
  ur: 'اردو',
  roman: 'Roman',
  en: 'English',
}

export const isLanguage = (value: unknown): value is Language =>
  typeof value === 'string' && (LANGUAGES as readonly string[]).includes(value)

export const isRtlLanguage = (lang: Language) => lang === 'ur'

/** BCP 47 tag for <html lang> — Roman Urdu is Urdu written in Latin script. */
export const htmlLangFor = (lang: Language) => (lang === 'roman' ? 'ur-Latn' : lang)

const STORAGE_KEY = 'barrelwatch_language'

export const storedLanguage = (): Language => {
  const value = localStorage.getItem(STORAGE_KEY)
  return isLanguage(value) ? value : 'en'
}

export const storeLanguage = (lang: Language) => localStorage.setItem(STORAGE_KEY, lang)
