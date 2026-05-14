'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { ChevronLeft, ChevronRight, Play, Pause } from 'lucide-react'
import { useGalleryStore } from '@/lib/store/gallery-store'
import { useT } from '@/lib/i18n/use-t'
import { pickLocalized } from '@/lib/i18n/pick'
import { cn } from '@/lib/utils'
import LightRays from './light-rays'

/**
 * 品牌光影面板：单个大 16:9 播放器 + 底部左右滑块在 3 个视频间切换。
 * 切换时先清空 activeVideoSlot，避免跨视频的音频残留。
 */
export function LeftBrandVideos() {
  const videos = useGalleryStore((s) => s.data?.videos) ?? []
  const locale = useGalleryStore((s) => s.locale)
  const setActiveSlot = useGalleryStore((s) => s.setActiveVideoSlot)
  const t = useT()
  const [current, setCurrent] = useState(0)

  const total = videos.length
  useEffect(() => {
    if (total === 0) {
      setCurrent(0)
    } else {
      setCurrent((c) => Math.min(c, total - 1))
    }
  }, [total])

  const activeVideo = videos[current]

  const goTo = (next: number) => {
    if (total === 0) return
    const idx = ((next % total) + total) % total
    if (idx !== current) {
      setActiveSlot(null)
      setCurrent(idx)
    }
  }

  return (
    <section className="relative flex h-full w-full items-center justify-center bg-[radial-gradient(ellipse_at_center,rgba(146,100,28,0.22),transparent_70%)] px-16 pb-24 pt-28">
      <div className="pointer-events-none absolute inset-0 z-0">
        <LightRays
          raysOrigin="top-center"
          raysColor="#f4c871"
          raysSpeed={0.8}
          lightSpread={1.1}
          rayLength={1.6}
          fadeDistance={1.2}
          saturation={1}
          followMouse={false}
          mouseInfluence={0}
          noiseAmount={0.08}
          distortion={0.03}
        />
      </div>

      <div className="relative z-10 flex w-full flex-col items-center gap-6">
        <div className="w-full max-w-[min(1100px,92%)]">
          {activeVideo ? (
            <VideoSlot
              key={activeVideo.slot}
              slot={activeVideo.slot}
              title={pickLocalized(
                activeVideo.title,
                activeVideo.titleEn,
                activeVideo.titleKo,
                locale,
              )}
              poster={activeVideo.posterUrl}
              url={activeVideo.externalUrl}
            />
          ) : null}
        </div>

        {total > 1 ? (
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => goTo(current - 1)}
              aria-label={t.nav.prevPanel}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/10 backdrop-blur-xl transition-all ease-apple hover:bg-white/20 active:scale-95"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-4">
              {videos.map((v, i) => (
                <button
                  key={v.slot}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`${t.slot.prefix} ${v.slot}`}
                  className={cn(
                    'h-1.5 rounded-full transition-all duration-300 ease-apple',
                    i === current ? 'w-16 bg-white' : 'w-8 bg-white/30 hover:bg-white/60',
                  )}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => goTo(current + 1)}
              aria-label={t.nav.nextPanel}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/10 backdrop-blur-xl transition-all ease-apple hover:bg-white/20 active:scale-95"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        ) : null}
      </div>
    </section>
  )
}

function VideoSlot({
  slot,
  title,
  poster,
  url,
}: {
  slot: number
  title: string
  poster: string
  url: string | null
}) {
  const activeSlot = useGalleryStore((s) => s.activeVideoSlot)
  const setActiveSlot = useGalleryStore((s) => s.setActiveVideoSlot)
  const ref = useRef<HTMLVideoElement | null>(null)
  const isActive = activeSlot === slot
  const t = useT()

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (isActive) {
      el.muted = false
      void el.play().catch(() => {
        el.muted = true
        void el.play().catch(() => undefined)
      })
    } else {
      el.pause()
      el.currentTime = 0
    }
  }, [isActive])

  return (
    <button
      type="button"
      onClick={() => url && setActiveSlot(isActive ? null : slot)}
      className={cn(
        'group relative flex w-full flex-col overflow-hidden rounded-3xl border border-white/10 bg-black/40 text-left transition-all duration-300 ease-apple',
        isActive && 'shadow-glow ring-2 ring-ring',
        !url && 'cursor-not-allowed',
      )}
    >
      <div className="relative aspect-video w-full overflow-hidden">
        {url ? (
          <video
            ref={ref}
            poster={poster}
            src={url}
            playsInline
            preload="metadata"
            className="h-full w-full object-cover"
          />
        ) : (
          <Image src={poster} alt={title} fill sizes="33vw" className="object-cover opacity-80" />
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/75" />
      </div>
      <div className="flex items-center justify-between px-5 py-4">
        <div>
          <div className="text-[10px] uppercase tracking-[0.24em] text-white/50">
            {t.slot.prefix} {slot}
          </div>
          <div className="text-lg font-medium text-white">{title}</div>
        </div>
        <span
          className={cn(
            'inline-flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-white/10 backdrop-blur transition-all',
            'group-hover:bg-white/20',
            isActive && 'bg-white text-black',
          )}
          aria-hidden
        >
          {isActive ? (
            <Pause className="h-5 w-5" />
          ) : (
            <Play className="h-5 w-5 translate-x-[1px]" />
          )}
        </span>
      </div>
      {!url ? (
        <div className="pointer-events-none absolute right-4 top-4 rounded-full bg-white/10 px-3 py-0.5 text-[10px] uppercase tracking-widest text-white/60">
          {t.slot.empty}
        </div>
      ) : null}
    </button>
  )
}
