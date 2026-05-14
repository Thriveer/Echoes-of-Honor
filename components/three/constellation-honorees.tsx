'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

import { HonoreeAvatar } from './honoree-avatar'
import type { GalaxyShape } from './galaxy-disk'
import { useGalleryStore } from '@/lib/store/gallery-store'
import { CONSTELLATION_COLORS, type AwardData } from '@/lib/gallery-data'

/** 同时在场最多人数 */
const SLOT_COUNT = 20
/** 单个员工"亮"持续时间随机区间（ms） */
const SLOT_HOLD_MIN_MS = 9000
const SLOT_HOLD_MAX_MS = 18000
/** 淡出过渡停留时间，需 ≥ HonoreeAvatar 内 lerp 衰减到 ~0 的时间 */
const SLOT_FADE_MS = 2200
/** 任意两人之间允许的最小 3D 距离，防止重叠 */
const MIN_3D_GAP = 0.92
const SAFE_X = 2.7
const SAFE_Y = 1.05
const SAFE_Z_FRONT = 0.9
const SAFE_Z_BACK = -1.15

type Vec3 = [number, number, number]

/**
 * 子版块（slug）下的获奖员工头像簇。
 * - 位置按背景星云形状（spiral/ring/sphere/helix）采样，让员工"绑在"星云中的某颗星；
 * - 由父 group 统一公转，不再自转，与背景粒子完全同步；
 * - 每个槽位独立调度：随机停留 → 渐隐 → 换位置 + 换人 → 渐显；
 * - HonoreeAvatar 内部按相机距离再叠一层缩放，强化近大远小。
 */

interface Props {
  slug: string
  /** 与背景星云一致的形状 */
  shape: GalaxyShape
  /** 与背景星云一致的半径 */
  radius: number
  /** 默认 0：交给父 group 公转 */
  rotationSpeed?: number
}

interface SlotState {
  award: AwardData
  visible: boolean
  position: Vec3
}

export function ConstellationHonorees({ slug, shape, radius, rotationSpeed = 0 }: Props) {
  const groupRef = useRef<THREE.Group>(null)
  const awardsRaw = useGalleryStore((s) => s.data?.awards)
  const constellationsRaw = useGalleryStore((s) => s.data?.constellations)
  const constellation = (constellationsRaw ?? []).find((c) => c.slug === slug)
  const accent = CONSTELLATION_COLORS[slug] ?? '#d4a64a'

  const honorees = useMemo(() => {
    if (!constellation) return []
    return (awardsRaw ?? []).filter(
      (a) => a.type === constellation.name && (a.person !== null || a.department !== null),
    )
  }, [awardsRaw, constellation])

  const slotCount = Math.min(SLOT_COUNT, honorees.length)

  const [slots, setSlots] = useState<Array<SlotState | null>>(() =>
    Array.from({ length: SLOT_COUNT }, () => null),
  )

  const honoreesRef = useRef<AwardData[]>(honorees)
  useEffect(() => {
    honoreesRef.current = honorees
  }, [honorees])

  useEffect(() => {
    if (honorees.length === 0) {
      setSlots(Array.from({ length: SLOT_COUNT }, () => null))
      return undefined
    }

    const N = Math.min(SLOT_COUNT, honorees.length)
    const shuffled = shuffleArray(honorees)
    const initial: Array<SlotState | null> = Array.from({ length: SLOT_COUNT }, () => null)
    const used = new Set<number>()
    const occupied: Vec3[] = []
    for (let i = 0; i < N; i += 1) {
      const a = shuffled[i]!
      const pos = pickAnchor(shape, radius, occupied)
      occupied.push(pos)
      initial[i] = { award: a, visible: true, position: pos }
      used.add(a.id)
    }
    setSlots(initial)

    if (honorees.length <= N) return undefined

    const timers: number[] = []

    const scheduleSlot = (index: number, initialDelay = 0) => {
      const holdMs =
        SLOT_HOLD_MIN_MS + Math.random() * (SLOT_HOLD_MAX_MS - SLOT_HOLD_MIN_MS) + initialDelay

      timers[index] = window.setTimeout(() => {
        // 1) 触发淡出
        setSlots((prev) => {
          const next = prev.slice()
          const cur = next[index]
          if (cur) next[index] = { ...cur, visible: false }
          return next
        })

        // 2) 等淡出动画完成 → 换位置 + 换人 → 触发淡入
        timers[index] = window.setTimeout(() => {
          setSlots((prev) => {
            const next = prev.slice()
            const cur = next[index]
            if (cur) used.delete(cur.award.id)

            const pool = honoreesRef.current.filter((a) => !used.has(a.id))
            const source = pool.length > 0 ? pool : honoreesRef.current
            const pick = source[Math.floor(Math.random() * source.length)]!
            used.add(pick.id)

            const others: Vec3[] = []
            next.forEach((s, idx) => {
              if (s && idx !== index) others.push(s.position)
            })
            const newPos = pickAnchor(shape, radius, others)

            next[index] = { award: pick, visible: true, position: newPos }
            return next
          })

          scheduleSlot(index)
        }, SLOT_FADE_MS)
      }, holdMs)
    }

    for (let i = 0; i < N; i += 1) {
      scheduleSlot(i, Math.random() * SLOT_HOLD_MIN_MS)
    }

    return () => {
      timers.forEach((t) => window.clearTimeout(t))
    }
  }, [honorees, shape, radius])

  useFrame((_, delta) => {
    if (groupRef.current && rotationSpeed !== 0) {
      groupRef.current.rotation.y += delta * rotationSpeed
    }
  })

  if (honorees.length === 0) return null

  if (honorees.length === 1) {
    return (
      <group ref={groupRef}>
        <HonoreeAvatar award={honorees[0]!} position={[0, 0.25, 0.65]} accent={accent} visible />
      </group>
    )
  }

  return (
    <group ref={groupRef}>
      {slots.map((s, i) => {
        if (!s || i >= slotCount) return null
        return (
          <HonoreeAvatar
            key={`slot-${i}`}
            award={s.award}
            position={s.position}
            accent={accent}
            visible={s.visible}
          />
        )
      })}
    </group>
  )
}

// ------- helpers -------

function shuffleArray<T>(arr: T[]): T[] {
  const next = arr.slice()
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[next[i], next[j]] = [next[j]!, next[i]!]
  }
  return next
}

function dist3(a: Vec3, b: Vec3): number {
  const dx = a[0] - b[0]
  const dy = a[1] - b[1]
  const dz = a[2] - b[2]
  return Math.sqrt(dx * dx + dy * dy + dz * dz)
}

/** 在指定形状的星云内随机采样一颗"星"的位置，避免与已占用位置距离过近 */
function pickAnchor(shape: GalaxyShape, radius: number, occupied: Vec3[]): Vec3 {
  let best: Vec3 = sampleShape(shape, radius)
  let bestMin = -1
  for (let attempt = 0; attempt < 40; attempt += 1) {
    const p = sampleShape(shape, radius)
    let minD = Infinity
    for (const o of occupied) minD = Math.min(minD, dist3(p, o))
    if (minD === Infinity) return p
    if (minD >= MIN_3D_GAP) return p
    if (minD > bestMin) {
      bestMin = minD
      best = p
    }
  }
  return best
}

function sampleShape(shape: GalaxyShape, radius: number): Vec3 {
  const safe = (p: Vec3): Vec3 => [
    THREE.MathUtils.clamp(p[0], -SAFE_X, SAFE_X),
    THREE.MathUtils.clamp(p[1], -SAFE_Y, SAFE_Y),
    THREE.MathUtils.clamp(p[2], SAFE_Z_BACK, SAFE_Z_FRONT),
  ]

  if (shape === 'ring') {
    // 环形：收成前视椭圆，保证成员牌都在视窗内。
    const theta = Math.random() * Math.PI * 2
    const rr = radius * (0.54 + Math.random() * 0.24)
    const x = Math.cos(theta) * rr * 1.08 + (Math.random() - 0.5) * 0.28
    const y = Math.sin(theta) * rr * 0.34 + (Math.random() - 0.5) * 0.22
    const z = (Math.random() - 0.5) * 1.45
    return safe([x, y, z])
  }
  if (shape === 'sphere') {
    // 球状星团：改成压扁球面，避免顶部/底部出界。
    const u = Math.random()
    const v = Math.random()
    const phi = Math.acos(2 * u - 1)
    const theta = 2 * Math.PI * v
    const rr = radius * (0.48 + Math.random() * 0.3)
    const x = rr * Math.sin(phi) * Math.cos(theta) * 1.05
    const y = rr * Math.cos(phi) * 0.42
    const z = rr * Math.sin(phi) * Math.sin(theta) * 0.42
    return safe([x, y, z])
  }
  if (shape === 'helix') {
    // 双螺旋：视觉上保留螺旋，但高度和深度压到安全范围。
    const t = Math.random()
    const yy = (t - 0.5) * 1.9
    const turns = 3.0
    const arm = Math.random() < 0.5 ? 0 : Math.PI
    const angle = t * Math.PI * 2 * turns + arm
    const rr = radius * 0.54 + (Math.random() - 0.5) * 0.18
    return safe([Math.cos(angle) * rr * 1.35, yy, Math.sin(angle) * rr * 0.42])
  }
  // spiral：5 条旋臂上散布
  const branches = 5
  const branchIdx = Math.floor(Math.random() * branches)
  const r = radius * (0.3 + Math.random() * 0.55)
  const branchAngle = (branchIdx / branches) * Math.PI * 2
  const spinAngle = r * 1.18
  const x = Math.cos(branchAngle + spinAngle) * r * 1.05 + (Math.random() - 0.5) * 0.32
  const y = (Math.random() - 0.5) * 0.82
  const z = Math.sin(branchAngle + spinAngle) * r * 0.45 + (Math.random() - 0.5) * 0.3
  return safe([x, y, z])
}
