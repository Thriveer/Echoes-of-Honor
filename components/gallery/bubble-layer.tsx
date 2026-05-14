'use client'

import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { useGalleryStore } from '@/lib/store/gallery-store'
import { useT } from '@/lib/i18n/use-t'
import { pickLocalized } from '@/lib/i18n/pick'

const VISIBLE_BUBBLE_COUNT = 7
const ROTATE_MS = 9000

const SAFE_SLOTS = [
  { left: 24, top: 43 },
  { left: 42, top: 36 },
  { left: 63, top: 42 },
  { left: 78, top: 50 },
  { left: 31, top: 61 },
  { left: 52, top: 55 },
  { left: 70, top: 66 },
  { left: 20, top: 70 },
  { left: 45, top: 72 },
  { left: 82, top: 69 },
] as const

/**
 * 气泡对象池：由 Award 表驱动（year = 当前选中的年份 + 授予对象为个人 的记录）。
 * 点击气泡弹出统一 DetailModal。
 */
export function BubbleLayer() {
  const awards = useGalleryStore((s) => s.data?.awards)
  const constellations = useGalleryStore((s) => s.data?.constellations)
  const year = useGalleryStore((s) => s.data?.year)
  const view = useGalleryStore((s) => s.galaxyView)
  const openDetail = useGalleryStore((s) => s.openDetail)
  const locale = useGalleryStore((s) => s.locale)
  const t = useT()

  const bubbles = useMemo(() => (awards ?? []).filter((a) => a.person != null), [awards])
  const [cycle, setCycle] = useState(0)
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  useEffect(() => {
    if (bubbles.length <= VISIBLE_BUBBLE_COUNT) {
      setCycle(0)
      return undefined
    }
    const timer = window.setInterval(() => setCycle((v) => v + 1), ROTATE_MS)
    return () => window.clearInterval(timer)
  }, [bubbles.length])

  const visible = useMemo(() => {
    const seed = (year ?? 0) * 101 + cycle * 997
    const pool = shuffleBySeed(bubbles, seed).slice(0, VISIBLE_BUBBLE_COUNT)
    const slots = shuffleBySeed([...SAFE_SLOTS], seed + 503)
    return pool.map((award, index) => ({
      award,
      slot: slots[index % slots.length]!,
    }))
  }, [bubbles, cycle, year])

  if (view.mode === 'constellation') return null
  if (bubbles.length === 0) return null

  return (
    <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
      {visible.map(({ award: a, slot }, i) => {
        const delay = (i % 6) * 0.4
        const person = a.person!
        const personName = pickLocalized(person.name, person.nameEn, person.nameKo, locale)
        const deptName = pickLocalized(
          person.departmentName ?? '',
          person.departmentNameEn,
          person.departmentNameKo,
          locale,
        )
        const constellation = (constellations ?? []).find((c) => c.name === a.type)
        const typeName = constellation
          ? pickLocalized(constellation.name, constellation.nameEn, constellation.nameKo, locale)
          : a.type
        const bodyLocalized = pickLocalized(
          a.descriptionMd ?? '',
          a.descriptionMdEn,
          a.descriptionMdKo,
          locale,
        )
        const bioLocalized = pickLocalized(person.bio ?? '', person.bioEn, person.bioKo, locale)
        return (
          <motion.button
            key={a.id}
            type="button"
            initial={{ opacity: 0, y: 20 }}
            animate={mounted ? { opacity: 1, y: [0, -8, 0] } : { opacity: 0 }}
            transition={{
              duration: 6 + (i % 4),
              delay,
              repeat: Infinity,
              ease: [0.22, 1, 0.36, 1],
            }}
            onClick={() =>
              openDetail({
                source: 'bubble',
                title: personName,
                subtitle: `${deptName} · ${typeName}（${a.year}）`,
                bodyMd:
                  bodyLocalized || bioLocalized || t.modal.bubbleBody(personName, a.year, typeName),
                imageUrl: person.avatarUrl,
                meta: {
                  [t.modal.meta.category]: deptName || '—',
                  [t.modal.meta.constellation]: typeName,
                  [t.modal.meta.year]: a.year,
                },
              })
            }
            style={{ left: `${slot.left}%`, top: `${slot.top}%` }}
            className="pointer-events-auto absolute flex min-w-[132px] max-w-[190px] -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-sm text-white/90 shadow-glass backdrop-blur-xl transition-all hover:z-30 hover:bg-white/20 hover:shadow-glow"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-galaxy-nebula to-galaxy-aurora text-[11px] font-semibold text-white">
              {personName.slice(0, 1)}
            </span>
            <span className="flex min-w-0 flex-col text-left leading-tight">
              <span className="truncate text-sm font-medium">{personName}</span>
              <span className="text-[10px] uppercase tracking-[0.14em] text-white/60">
                {typeName}
              </span>
            </span>
          </motion.button>
        )
      })}
      {/* Unused year binding is intentional — re-render is triggered by store reset on year change */}
      <span hidden>{year}</span>
    </div>
  )
}

function shuffleBySeed<T>(items: readonly T[], seed: number): T[] {
  const next = [...items]
  let state = seed >>> 0
  const random = () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1))
    ;[next[i], next[j]] = [next[j]!, next[i]!]
  }
  return next
}
