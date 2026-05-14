'use client'

import { LOCALES, type Locale } from '@/lib/store/gallery-store'
import { useLocale } from '@/lib/i18n/use-t'
import { cn } from '@/lib/utils'

const LABELS: Record<Locale, string> = {
  zh: '中',
  en: 'EN',
  ko: '한',
}

const LONG_LABELS: Record<Locale, string> = {
  zh: '中文',
  en: 'English',
  ko: '한국어',
}

export function LocaleSwitcher() {
  const { locale, setLocale } = useLocale()

  return (
    <div
      role="group"
      aria-label="Language"
      className="inline-flex h-9 items-center gap-1 rounded-full border border-white/15 bg-white/10 p-1 backdrop-blur-xl"
    >
      {LOCALES.map((l) => {
        const active = locale === l
        return (
          <button
            key={l}
            type="button"
            onClick={() => setLocale(l)}
            aria-label={LONG_LABELS[l]}
            aria-pressed={active}
            className={cn(
              'inline-flex h-7 min-w-[2rem] items-center justify-center rounded-full px-2.5 text-xs font-medium transition-colors',
              active
                ? 'bg-white text-black shadow-[0_0_12px_rgba(255,255,255,0.25)]'
                : 'text-white/75 hover:bg-white/10 hover:text-white',
            )}
          >
            {LABELS[l]}
          </button>
        )
      })}
    </div>
  )
}
