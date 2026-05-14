'use client'

import { Stars } from '@react-three/drei'
import type { RenderQuality } from './galaxy-scene'

export function StarField({ quality = 'lite' }: { quality?: RenderQuality }) {
  return (
    <Stars
      radius={120}
      depth={80}
      count={quality === 'lite' ? 2200 : 4500}
      factor={3.5}
      saturation={0}
      fade
      speed={quality === 'lite' ? 0.35 : 0.6}
    />
  )
}
