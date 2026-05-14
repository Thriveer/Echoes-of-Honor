'use client'

import { useRouter } from 'next/navigation'
import { useTransition } from 'react'
import { Calendar } from 'lucide-react'
import { useGalleryStore } from '@/lib/store/gallery-store'
import { useT } from '@/lib/i18n/use-t'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { getCurrentYear } from '@/lib/year'

export function YearSwitcher() {
  const year = useGalleryStore((s) => s.data?.year ?? getCurrentYear())
  const availableYears = useGalleryStore((s) => s.data?.availableYears) ?? []
  const router = useRouter()
  const [pending, start] = useTransition()
  const t = useT()

  function onChange(next: string) {
    start(() => {
      router.push(`/?year=${next}`)
      router.refresh()
    })
  }

  const years = availableYears.length > 0 ? availableYears : [getCurrentYear()]

  return (
    <div className="glass pointer-events-auto flex items-center gap-2 rounded-full px-3 py-1.5 text-sm">
      <Calendar className="h-4 w-4 opacity-70" />
      <Select value={String(year)} onValueChange={onChange}>
        <SelectTrigger className="h-7 min-w-[86px] border-0 bg-transparent px-2 text-sm">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {years.map((y) => (
            <SelectItem key={y} value={String(y)}>
              {`${y}${t.year.suffix}`}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {pending ? <span className="animate-pulse text-xs text-muted-foreground">…</span> : null}
    </div>
  )
}
