'use client'

import type { CSSProperties } from 'react'
import { Canvas } from '@react-three/fiber'
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing'
import { Sparkles } from '@react-three/drei'
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react'
import { StarField } from './star-field'
import { ConstellationInterior } from './constellation-interior'
import { CameraRig } from './camera-rig'
import { OverviewGalaxyVortex } from './overview-galaxy-vortex'
import { useGalleryStore } from '@/lib/store/gallery-store'
import { useT } from '@/lib/i18n/use-t'
import { cn } from '@/lib/utils'
import { pickLocalized } from '@/lib/i18n/pick'
import { CONSTELLATION_COLORS } from '@/lib/gallery-data'

export type RenderQuality = 'lite' | 'balanced'

export function GalaxyScene({ quality = 'lite' }: { quality?: RenderQuality }) {
  const view = useGalleryStore((s) => s.galaxyView)
  const exit = useGalleryStore((s) => s.exitConstellation)
  const t = useT()
  const lite = quality === 'lite'
  const bloom =
    view.mode === 'constellation'
      ? { intensity: lite ? 0.38 : 0.62, threshold: 0.34, smoothing: 0.34, darkness: 0.82 }
      : { intensity: lite ? 0.45 : 0.85, threshold: 0.28, smoothing: 0.28, darkness: 0.85 }

  return (
    <div className="relative h-full w-full overflow-hidden bg-black">
      <Canvas
        dpr={lite ? [1, 1] : [1, 1.5]}
        gl={{ antialias: !lite, powerPreference: 'high-performance', alpha: false }}
        camera={{ position: [0, 3.5, 9], fov: 45, near: 0.1, far: 200 }}
        style={{ position: 'absolute', inset: 0, zIndex: 1 }}
      >
        <color attach="background" args={['#05060b']} />
        <fog attach="fog" args={['#05060b', 22, 48]} />

        <CameraRig />
        <StarField quality={quality} />
        {!lite ? (
          <Sparkles count={30} scale={[12, 6, 12]} size={2.2} speed={0.3} color="#7aa2ff" />
        ) : null}

        {view.mode === 'overview' ? <OverviewGalaxyVortex quality={quality} /> : null}

        {view.mode === 'constellation' && view.constellationSlug ? (
          <ConstellationInterior slug={view.constellationSlug} quality={quality} />
        ) : null}

        <EffectComposer multisampling={0}>
          <Bloom
            intensity={bloom.intensity}
            luminanceThreshold={bloom.threshold}
            luminanceSmoothing={bloom.smoothing}
            mipmapBlur
          />
          <Vignette eskil={false} offset={0.25} darkness={bloom.darkness} />
        </EffectComposer>
      </Canvas>

      {view.mode === 'constellation' ? (
        <>
          <ConstellationTitle />
          <ConstellationSwitcher />
          <button
            type="button"
            onClick={exit}
            className="glass group absolute bottom-10 right-6 z-10 inline-flex items-center gap-2.5 overflow-hidden rounded-full px-4 py-2.5 text-sm font-medium transition-colors hover:bg-white/15"
          >
            <span
              aria-hidden
              className="animate-nav-shimmer pointer-events-none absolute inset-0 bg-[linear-gradient(110deg,transparent_35%,rgba(230,238,255,0.65)_50%,transparent_65%)] mix-blend-screen"
              style={{ '--nav-shimmer-delay': '0.9s' } as CSSProperties}
            />
            <ArrowLeft className="relative h-5 w-5" />
            <span className="relative">{t.nav.back}</span>
          </button>
        </>
      ) : null}
    </div>
  )
}

function ConstellationTitle() {
  const view = useGalleryStore((s) => s.galaxyView)
  const constellations = useGalleryStore((s) => s.data?.constellations) ?? []
  const locale = useGalleryStore((s) => s.locale)

  if (view.mode !== 'constellation' || !view.constellationSlug) return null

  const constellation = constellations.find((c) => c.slug === view.constellationSlug)
  const title = constellation
    ? pickLocalized(constellation.name, constellation.nameEn, constellation.nameKo, locale)
    : ''
  if (!title) return null

  const accent = CONSTELLATION_COLORS[view.constellationSlug] ?? '#d4a64a'

  return (
    <div className="pointer-events-none absolute inset-x-0 top-32 z-10 flex justify-center">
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
          {title}
        </div>
      </div>
    </div>
  )
}

function ConstellationSwitcher() {
  const view = useGalleryStore((s) => s.galaxyView)
  const constellations = useGalleryStore((s) => s.data?.constellations) ?? []
  const enter = useGalleryStore((s) => s.enterConstellation)
  const prev = useGalleryStore((s) => s.prevConstellation)
  const next = useGalleryStore((s) => s.nextConstellation)
  const t = useT()

  if (view.mode !== 'constellation' || constellations.length < 2) return null

  const current = constellations.findIndex((c) => c.slug === view.constellationSlug)

  return (
    <div className="absolute inset-x-0 bottom-36 z-10 flex justify-center">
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
              aria-label={c.name}
              className={cn(
                'h-1.5 rounded-full transition-all duration-300 ease-apple',
                i === current ? 'w-16 bg-white' : 'w-8 bg-white/30 hover:bg-white/60',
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
