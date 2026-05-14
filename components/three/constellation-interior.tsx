'use client'

import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

import { GalaxyDisk, type GalaxyShape } from './galaxy-disk'
import { ConstellationHonorees } from './constellation-honorees'
import { useGalleryStore } from '@/lib/store/gallery-store'
import { CONSTELLATION_COLORS } from '@/lib/gallery-data'
import type { RenderQuality } from './galaxy-scene'

// 每个奖项子版块的宇宙形状
const CONSTELLATION_SHAPES: Record<string, GalaxyShape> = {
  'cooperation-king': 'spiral',
  'excellent-staff': 'ring',
  'excellent-department': 'sphere',
  'benefit-improvement': 'helix',
}

const INTERIOR_ROTATION_SPEED = 0.015

export function ConstellationInterior({
  slug,
  quality = 'lite',
}: {
  slug: string
  quality?: RenderQuality
}) {
  const constellations = useGalleryStore((s) => s.data?.constellations)

  const constellation = useMemo(
    () => (constellations ?? []).find((c) => c.slug === slug),
    [constellations, slug],
  )

  // 父 group：粒子盘 + 头像簇统一公转，让员工真正"绑在"星云的星上
  const cosmosRef = useRef<THREE.Group>(null)
  useFrame((_, d) => {
    if (cosmosRef.current) {
      cosmosRef.current.rotation.y += d * INTERIOR_ROTATION_SPEED
    }
  })

  if (!constellation) return null

  const accent = CONSTELLATION_COLORS[slug] ?? '#7aa2ff'
  const shape = CONSTELLATION_SHAPES[slug] ?? 'spiral'

  return (
    <group>
      <ambientLight intensity={0.35} />
      <pointLight position={[0, 4, 4]} intensity={1.1} color="#ffffff" />
      <pointLight position={[-4, -2, 3]} intensity={0.7} color={accent} />

      {/* 粒子背景 + 员工头像同处一个 group，绝对同步公转 */}
      <group ref={cosmosRef}>
        <GalaxyDisk
          count={quality === 'lite' ? 3200 : 6000}
          radius={7}
          shape={shape}
          insideColor="#ffffff"
          outsideColor={accent}
          rotationSpeed={0}
          size={quality === 'lite' ? 0.03 : 0.025}
        />

        {/* 员工分布收在相机安全视锥内，避免名单贴边或出视窗。 */}
        <ConstellationHonorees slug={slug} shape={shape} radius={2.55} rotationSpeed={0} />
      </group>
    </group>
  )
}
