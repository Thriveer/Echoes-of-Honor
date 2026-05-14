'use client'

import { useGalleryStore } from '@/lib/store/gallery-store'
import { useT } from '@/lib/i18n/use-t'
import { pickLocalized } from '@/lib/i18n/pick'
import { cn } from '@/lib/utils'
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react'
import { CONSTELLATION_COLORS } from '@/lib/gallery-data'

const OVERVIEW_POSITIONS = [
  { left: '26%', top: '36%' },
  { left: '63%', top: '32%' },
  { left: '34%', top: '66%' },
  { left: '70%', top: '62%' },
]

/**
 * 降级版中栏：CSS 星空 + 星座热点。
 * 作为 prefers-reduced-motion 或低配设备的 fallback。
 */
export function CenterGalaxyCss() {
  const view = useGalleryStore((s) => s.galaxyView)
  const exit = useGalleryStore((s) => s.exitConstellation)
  const enter = useGalleryStore((s) => s.enterConstellation)
  const next = useGalleryStore((s) => s.nextConstellation)
  const prev = useGalleryStore((s) => s.prevConstellation)
  const openDetail = useGalleryStore((s) => s.openDetail)
  const locale = useGalleryStore((s) => s.locale)
  const constellations = useGalleryStore((s) => s.data?.constellations) ?? []
  const active = constellations.find((c) => c.slug === view.constellationSlug)
  const activeIndex = constellations.findIndex((c) => c.slug === view.constellationSlug)
  const accent = view.constellationSlug
    ? (CONSTELLATION_COLORS[view.constellationSlug] ?? '#d4a64a')
    : '#d4a64a'
  const t = useT()

  return (
    <div className="relative h-full w-full overflow-hidden bg-[radial-gradient(ellipse_at_center,#101428_0%,#05060b_70%)]">
      <div className="absolute inset-0 bg-[url('/placeholders/stars.svg')] bg-cover opacity-30 mix-blend-screen" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(122,162,255,0.18),transparent_60%)]" />

      {view.mode === 'overview' ? (
        <div className="absolute inset-0">
          <div className="absolute left-1/2 top-1/2 h-[54vmin] w-[54vmin] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10 bg-[radial-gradient(circle,rgba(122,162,255,0.18),rgba(255,255,255,0.03)_42%,transparent_70%)] shadow-glow" />
          {constellations.map((c, i) => {
            const label = pickLocalized(c.name, c.nameEn, c.nameKo, locale)
            const pos = OVERVIEW_POSITIONS[i % OVERVIEW_POSITIONS.length]!
            const color = CONSTELLATION_COLORS[c.slug] ?? '#d4a64a'
            return (
              <button
                key={c.slug}
                type="button"
                onClick={() => enter(c.slug)}
                className="group absolute -translate-x-1/2 -translate-y-1/2"
                style={{ left: pos.left, top: pos.top }}
                aria-label={label}
              >
                <span
                  className="block h-16 w-16 rounded-full border transition-transform duration-300 group-hover:scale-110"
                  style={{
                    borderColor: hexAlpha(color, 0.5),
                    background: `radial-gradient(circle at 35% 30%, #ffffff, ${color} 34%, rgba(5,6,11,0.2) 72%)`,
                    boxShadow: `0 0 34px ${hexAlpha(color, 0.48)}`,
                  }}
                />
                <span className="mt-3 block whitespace-nowrap rounded-full border border-white/15 bg-black/40 px-4 py-1.5 text-sm text-white/90 backdrop-blur-xl">
                  {label}
                </span>
              </button>
            )
          })}
        </div>
      ) : active ? (
        <div className="absolute inset-0 p-8">
          <button
            type="button"
            onClick={exit}
            className="inline-flex items-center gap-2.5 rounded-full bg-white/10 px-4 py-2.5 text-sm font-medium backdrop-blur transition-colors hover:bg-white/20"
          >
            <ArrowLeft className="h-5 w-5" /> {t.nav.back}
          </button>
          <h3 className="mt-6 text-2xl font-semibold">
            {pickLocalized(active.name, active.nameEn, active.nameKo, locale)}
          </h3>
          <div className="pointer-events-none absolute inset-x-0 top-28 flex justify-center">
            <div
              className="relative overflow-hidden rounded-full border px-8 py-3 text-center backdrop-blur-xl"
              style={{
                borderColor: hexAlpha(accent, 0.38),
                background:
                  'linear-gradient(135deg, rgba(10,12,18,0.72), rgba(18,14,8,0.62), rgba(8,10,16,0.72))',
                boxShadow: `0 0 34px ${hexAlpha(accent, 0.18)}, inset 0 0 0 1px rgba(255,255,255,0.06)`,
              }}
            >
              <span
                aria-hidden
                className="absolute inset-x-8 top-0 h-px"
                style={{
                  background: `linear-gradient(90deg, transparent, ${hexAlpha(accent, 0.85)}, transparent)`,
                }}
              />
              <div className="text-[10px] uppercase tracking-[0.36em] text-white/45">
                Honor Constellation
              </div>
              <div
                className="mt-1 text-2xl font-semibold tracking-[0.22em]"
                style={{
                  color: '#f7ecd0',
                  textShadow: `0 0 18px ${hexAlpha(accent, 0.45)}`,
                }}
              >
                {pickLocalized(active.name, active.nameEn, active.nameKo, locale)}
              </div>
            </div>
          </div>
          <div className="mt-8 grid grid-cols-3 gap-6">
            {active.planets.map((p, idx) => {
              const label = pickLocalized(p.label, p.labelEn, p.labelKo, locale)
              const constName = pickLocalized(active.name, active.nameEn, active.nameKo, locale)
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() =>
                    openDetail({
                      source: p.kind === 'person' ? 'person' : 'department',
                      title: label,
                      subtitle: constName,
                      bodyMd: t.modal.fallbackAwardBody(label, constName),
                      imageUrl: null,
                      meta: {
                        [t.modal.meta.category]:
                          p.kind === 'person'
                            ? t.modal.category.person
                            : t.modal.category.department,
                        [t.modal.meta.constellation]: constName,
                      },
                    })
                  }
                  className={cn(
                    'flex flex-col items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-center transition-all hover:-translate-y-1 hover:shadow-glow',
                  )}
                >
                  <span className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-galaxy-nebula to-galaxy-aurora text-xl font-semibold text-white">
                    {label.slice(0, 2)}
                  </span>
                  <span className="text-sm">{label}</span>
                </button>
              )
            })}
          </div>
          {constellations.length > 1 ? (
            <div className="absolute inset-x-0 bottom-36 flex justify-center">
              <div className="flex items-center gap-5">
                <button
                  type="button"
                  onClick={prev}
                  aria-label={t.nav.prevAward}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/10 backdrop-blur-xl transition-all ease-apple hover:bg-white/20 active:scale-95"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <div className="flex items-center gap-4">
                  {constellations.map((c, i) => (
                    <button
                      key={c.slug}
                      type="button"
                      onClick={() => enter(c.slug)}
                      aria-label={pickLocalized(c.name, c.nameEn, c.nameKo, locale)}
                      className={cn(
                        'h-1.5 rounded-full transition-all duration-300 ease-apple',
                        i === activeIndex ? 'w-16 bg-white' : 'w-8 bg-white/30 hover:bg-white/60',
                      )}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={next}
                  aria-label={t.nav.nextAward}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/10 backdrop-blur-xl transition-all ease-apple hover:bg-white/20 active:scale-95"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}

function hexAlpha(hex: string, a: number): string {
  const h = hex.replace('#', '')
  const full =
    h.length === 3
      ? h
          .split('')
          .map((c) => c + c)
          .join('')
      : h
  const r = parseInt(full.slice(0, 2), 16)
  const g = parseInt(full.slice(2, 4), 16)
  const b = parseInt(full.slice(4, 6), 16)
  return `rgba(${r},${g},${b},${a})`
}
