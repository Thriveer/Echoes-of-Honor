'use client'

import { useGalleryStore, type Locale } from '@/lib/store/gallery-store'
import { messages, type Messages } from './messages'

export function useLocale(): { locale: Locale; setLocale: (l: Locale) => void } {
  const locale = useGalleryStore((s) => s.locale)
  const setLocale = useGalleryStore((s) => s.setLocale)
  return { locale, setLocale }
}

export function useT(): Messages {
  const locale = useGalleryStore((s) => s.locale)
  return messages[locale]
}
