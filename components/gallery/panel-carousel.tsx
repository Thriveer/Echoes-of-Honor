'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { useEffect } from 'react'
import type { CSSProperties } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { LeftBrandVideos } from './left-brand-videos'
import { CenterGalaxy } from './center-galaxy'
import { RightShowcase } from './right-showcase'
import { YearSwitcher } from './year-switcher'
import { LocaleSwitcher } from './locale-switcher'
import { PANEL_KEYS, useGalleryStore } from '@/lib/store/gallery-store'
import { useT } from '@/lib/i18n/use-t'
import { cn } from '@/lib/utils'

/**
 * 单屏 16:9 三面板轮播：
 * - 左右箭头、底部指示点、键盘 ←/→ 切换
 * - YearSwitcher 仅在银河面板，紧跟主标题右侧
 */
export function PanelCarousel() {
  const idx = useGalleryStore((s) => s.panelIndex)
  const dir = useGalleryStore((s) => s.panelDirection)
  const next = useGalleryStore((s) => s.nextPanel)
  const prev = useGalleryStore((s) => s.prevPanel)
  const setIdx = useGalleryStore((s) => s.setPanelIndex)
  const t = useT()

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'ArrowRight') next()
      else if (e.key === 'ArrowLeft') prev()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [next, prev])

  const key = PANEL_KEYS[idx] ?? 'galaxy'
  const meta = t.panels[key]

  return (
    <div className="relative h-full w-full overflow-hidden">
      {/* 顶部标题；荣誉银河下年份在标题右侧；右上为 Kia LOGO */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-30 flex items-start justify-between px-12 pt-8">
        <div className="min-w-0 pr-4">
          <div className="text-[11px] uppercase tracking-[0.3em] text-muted-foreground">
            {meta.kicker}
          </div>
          <div
            className={cn(
              'mt-1 flex flex-wrap items-baseline gap-x-4 gap-y-2',
              key === 'galaxy' && 'items-center',
            )}
          >
            <h1 className="text-glow text-3xl font-semibold tracking-tight">{meta.label}</h1>
            {key === 'galaxy' ? (
              <div className="pointer-events-auto shrink-0">
                <YearSwitcher />
              </div>
            ) : null}
          </div>
          <p className="text-white/62 mt-3 max-w-[42rem] text-sm leading-6">{meta.description}</p>
        </div>
        <div className="pointer-events-auto flex shrink-0 items-center gap-8">
          <LocaleSwitcher />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/kia-logo.png"
            alt="Kia"
            className="h-9 w-auto max-w-[min(200px,30vw)] object-contain object-right opacity-95 [filter:drop-shadow(0_0_20px_rgba(255,255,255,0.12))]"
          />
        </div>
      </div>

      {/* 面板滑动区 */}
      <div className="absolute inset-0">
        <AnimatePresence initial={false} mode="wait">
          <motion.section
            key={key}
            initial={{ opacity: 0, x: dir > 0 ? 80 : -80 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: dir > 0 ? -80 : 80 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0"
          >
            {key === 'videos' ? <LeftBrandVideos /> : null}
            {key === 'galaxy' ? <CenterGalaxy /> : null}
            {key === 'showcase' ? <RightShowcase /> : null}
          </motion.section>
        </AnimatePresence>
      </div>

      {/* 左右箭头：银色光影循环划过，提示可切换 */}
      <button
        type="button"
        onClick={prev}
        aria-label={t.nav.prevPanel}
        className="group absolute left-6 top-1/2 z-40 inline-flex h-14 w-14 -translate-y-1/2 items-center justify-center overflow-hidden rounded-full border border-white/15 bg-white/10 backdrop-blur-xl transition-all ease-apple hover:bg-white/20 hover:shadow-glow active:scale-95"
      >
        <span
          aria-hidden
          className="animate-nav-shimmer pointer-events-none absolute inset-0 bg-[linear-gradient(110deg,transparent_35%,rgba(230,238,255,0.65)_50%,transparent_65%)] mix-blend-screen"
          style={{ '--nav-shimmer-delay': '0s' } as CSSProperties}
        />
        <ChevronLeft className="relative h-7 w-7 transition-transform duration-300 ease-apple group-hover:-translate-x-0.5" />
      </button>
      <button
        type="button"
        onClick={next}
        aria-label={t.nav.nextPanel}
        className="group absolute right-6 top-1/2 z-40 inline-flex h-14 w-14 -translate-y-1/2 items-center justify-center overflow-hidden rounded-full border border-white/15 bg-white/10 backdrop-blur-xl transition-all ease-apple hover:bg-white/20 hover:shadow-glow active:scale-95"
      >
        <span
          aria-hidden
          className="animate-nav-shimmer pointer-events-none absolute inset-0 bg-[linear-gradient(110deg,transparent_35%,rgba(230,238,255,0.65)_50%,transparent_65%)] mix-blend-screen"
          style={{ '--nav-shimmer-delay': '1.7s' } as CSSProperties}
        />
        <ChevronRight className="relative h-7 w-7 transition-transform duration-300 ease-apple group-hover:translate-x-0.5" />
      </button>

      {/* 底部价值观图标条 */}
      <div className="pointer-events-none absolute inset-x-0 bottom-6 z-30 flex justify-center">
        <div className="flex w-full max-w-5xl items-end justify-between px-10">
          {[1, 5, 3, 2, 4].map((n) => (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              key={n}
              src={`/values/${n}.png`}
              alt=""
              className="h-20 w-auto opacity-75 [filter:invert(1)_brightness(1.25)]"
            />
          ))}
        </div>
      </div>

      {/* 顶部指示器 */}
      <div className="pointer-events-none absolute inset-x-0 top-8 z-30 flex items-center justify-center gap-6">
        {PANEL_KEYS.map((p, i) => (
          <button
            key={p}
            type="button"
            onClick={() => setIdx(i)}
            aria-label={t.panels[p].label}
            className="group pointer-events-auto flex flex-col items-center gap-2.5"
          >
            <span
              className={cn(
                'h-2 rounded-full transition-all duration-300 ease-apple',
                i === idx ? 'w-20 bg-white' : 'w-10 bg-white/30 group-hover:bg-white/60',
              )}
            />
            <span
              className={cn(
                'text-sm uppercase tracking-[0.24em] transition-colors',
                i === idx ? 'text-white' : 'text-white/40 group-hover:text-white/70',
              )}
            >
              {t.panels[p].label}
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}
