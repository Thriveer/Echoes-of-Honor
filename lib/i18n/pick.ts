import type { Locale } from '@/lib/store/gallery-store'

/**
 * 按 locale 选取最合适的字段；空值回落到中文 base。
 */
export function pickLocalized(
  base: string,
  en: string | null | undefined,
  ko: string | null | undefined,
  locale: Locale,
): string {
  if (locale === 'en') return en?.trim() ? en : base
  if (locale === 'ko') return ko?.trim() ? ko : base
  return base
}
