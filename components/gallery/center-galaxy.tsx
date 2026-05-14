'use client'

import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'
import { CenterGalaxyCss } from './center-galaxy-css'
import { BubbleLayer } from './bubble-layer'
import type { RenderQuality } from '@/components/three/galaxy-scene'

const GalaxyScene = dynamic(
  () => import('@/components/three/galaxy-scene').then((m) => m.GalaxyScene),
  { ssr: false, loading: () => <CenterGalaxyCss /> },
)

/**
 * 中栏入口：根据环境决定使用 3D 或降级 CSS 版本。
 * - 尊重 prefers-reduced-motion
 * - 低并发（hardwareConcurrency < 4）回退 CSS
 */
export function CenterGalaxy() {
  const [use3d, setUse3d] = useState(false)
  const [quality, setQuality] = useState<RenderQuality>('lite')

  useEffect(() => {
    if (typeof window === 'undefined') return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const hc = navigator.hardwareConcurrency ?? 4
    const dpr = window.devicePixelRatio || 1
    const memory =
      typeof (navigator as Navigator & { deviceMemory?: number }).deviceMemory === 'number'
        ? (navigator as Navigator & { deviceMemory?: number }).deviceMemory!
        : 8
    const webgl = canUseWebGL()
    const shouldUse3d = !reduced && webgl && hc >= 4 && memory >= 4

    setUse3d(shouldUse3d)
    setQuality(hc >= 8 && memory >= 8 && dpr <= 1.5 ? 'balanced' : 'lite')
  }, [])

  return (
    <div className="relative h-full w-full">
      {use3d ? <GalaxyScene quality={quality} /> : <CenterGalaxyCss />}
      <BubbleLayer />
    </div>
  )
}

function canUseWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas')
    return !!(
      canvas.getContext('webgl2', { powerPreference: 'high-performance' }) ||
      canvas.getContext('webgl', { powerPreference: 'high-performance' })
    )
  } catch {
    return false
  }
}
