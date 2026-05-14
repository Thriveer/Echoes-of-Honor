'use client'

import type { CSSProperties } from 'react'
import { useCallback, useEffect, useState } from 'react'
import Image from 'next/image'
import { useGalleryStore } from '@/lib/store/gallery-store'
import { pickLocalized } from '@/lib/i18n/pick'
import Beams from './beams'

const TROPHY_FILTER =
  '[filter:sepia(1)_saturate(1.6)_hue-rotate(-20deg)_brightness(0.9)_contrast(1.05)]'

/** 同一张卡上的扫光周期（20～60s 内取较舒适的中值，仅高亮项播放） */
const SWEEP_PERIOD_SEC = 32

/**
 * 荣誉回响面板：Beams 光束背景 + 暗金色奖杯网格，同一时间只在一个奖杯上播放光影扫过，并轮换。
 */
export function RightShowcase() {
  const items = useGalleryStore((s) => s.data?.showcase) ?? []
  const openDetail = useGalleryStore((s) => s.openDetail)
  const locale = useGalleryStore((s) => s.locale)
  const [sweepIndex, setSweepIndex] = useState(0)

  const nextSweep = useCallback(() => {
    setSweepIndex((i) => {
      if (items.length === 0) return 0
      return (i + 1) % items.length
    })
  }, [items.length])

  useEffect(() => {
    if (items.length === 0) {
      setSweepIndex(0)
    } else {
      setSweepIndex((i) => Math.min(i, items.length - 1))
    }
  }, [items.length])

  useEffect(() => {
    if (items.length < 2) return
    const ms = Math.round(SWEEP_PERIOD_SEC * 1000)
    const t = setInterval(nextSweep, ms)
    return () => clearInterval(t)
  }, [items.length, nextSweep])

  return (
    <section className="relative h-full w-full overflow-hidden px-14 pb-24 pt-36">
      <div className="pointer-events-none absolute inset-0 z-0">
        <Beams
          beamWidth={2}
          beamHeight={15}
          beamNumber={12}
          lightColor="#ffffff"
          speed={2}
          noiseIntensity={1.75}
          scale={0.2}
          rotation={0}
        />
      </div>
      <div className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.3),rgba(0,0,0,0.65))]" />
      <div className="relative z-10 grid h-full grid-cols-6 gap-4 overflow-auto pr-1">
        {items.map((item, index) => {
          const title = pickLocalized(item.title, item.titleEn, item.titleKo, locale)
          const detail = pickLocalized(item.detail, item.detailEn, item.detailKo, locale)
          return (
            <button
              key={item.id}
              type="button"
              onClick={() =>
                openDetail({
                  source: 'showcase',
                  title,
                  bodyMd: detail,
                  imageUrl: item.imageUrl,
                })
              }
              className="group relative flex flex-col gap-2 rounded-2xl border border-amber-300/15 bg-gradient-to-br from-amber-200/[0.04] to-white/0 p-2.5 text-left transition-all duration-300 ease-apple hover:-translate-y-1 hover:border-amber-200/35 hover:shadow-glass"
            >
              <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-black/50">
                <Image
                  src={item.imageUrl}
                  alt={title}
                  fill
                  sizes="16vw"
                  className={`object-cover transition-transform duration-500 ease-apple group-hover:scale-[1.04] ${TROPHY_FILTER}`}
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
                {/* 奖杯图底部叠加的奖项名（替代占位图里的 Echoes of Honor） */}
                <div className="pointer-events-none absolute inset-x-2 bottom-2 text-center">
                  <div
                    className="line-clamp-2 text-[12px] font-medium leading-tight tracking-[0.02em] text-amber-100"
                    style={{ textShadow: '0 1px 6px rgba(0,0,0,0.85)' }}
                  >
                    {title}
                  </div>
                </div>
                {sweepIndex === index ? (
                  <div
                    className="animate-trophy-sweep pointer-events-none absolute inset-0 bg-[linear-gradient(110deg,transparent_40%,rgba(255,220,150,0.45)_50%,transparent_60%)] bg-[length:250%_100%] mix-blend-screen"
                    style={
                      {
                        '--sweep-duration': `${SWEEP_PERIOD_SEC}s`,
                        '--sweep-delay': '0s',
                      } as CSSProperties
                    }
                  />
                ) : null}
              </div>
              <div className="px-1 pb-1">
                <div className="line-clamp-2 text-[11px] leading-4 text-amber-100/65">{detail}</div>
              </div>
            </button>
          )
        })}
      </div>
    </section>
  )
}
