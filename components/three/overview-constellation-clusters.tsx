'use client'

import { useMemo } from 'react'
import { Html } from '@react-three/drei'
import * as THREE from 'three'

import { useGalleryStore } from '@/lib/store/gallery-store'
import { useT } from '@/lib/i18n/use-t'
import { pickLocalized } from '@/lib/i18n/pick'

/**
 * 在主银河盘（branches=5, spin=1.22, radius=7.8）上
 * 选 5 条旋臂各取一段作为锚点，生成 5 处"星座感"高亮簇。
 * 每簇：
 *  - 粒子按 60/30/10 拆 3 档大小（有大有小的真实星空感）
 *  - 上方竖一根银线 + 小牌子（奖项名）
 *  - 中心一个隐形 sphere 作点击热区
 * 整体静态几何，跟随父 group 公转。
 */
const DISK_BRANCHES = 5
const DISK_SPIN = 1.22
const DISK_RADIUS = 7.8

interface ClusterConfig {
  slug: string
  color: string
  label: string
  branchIndex: number
  t: number
  seed: number
}

const CLUSTERS: ClusterConfig[] = [
  {
    slug: 'cooperation-king',
    color: '#f5c25a',
    label: '合作王',
    branchIndex: 0,
    t: 0.58,
    seed: 101,
  },
  {
    slug: 'excellent-staff',
    color: '#7aa2ff',
    label: '优秀员工',
    branchIndex: 1,
    t: 0.72,
    seed: 211,
  },
  {
    slug: 'excellent-department',
    color: '#5ad9a3',
    label: '优秀部门',
    branchIndex: 2,
    t: 0.52,
    seed: 307,
  },
  {
    slug: 'benefit-improvement',
    color: '#c78dff',
    label: '收益改善奖',
    branchIndex: 3,
    t: 0.8,
    seed: 431,
  },
  {
    slug: 'cooperation-king',
    color: '#ff8a6a',
    label: '合作王',
    branchIndex: 4,
    t: 0.46,
    seed: 547,
  },
]

const TOTAL_PER_CLUSTER = 100
const SMALL_COUNT = 60
const MEDIUM_COUNT = 30
const LARGE_COUNT = TOTAL_PER_CLUSTER - SMALL_COUNT - MEDIUM_COUNT // 10

const CLUSTER_RADIUS = 0.9
const CLUSTER_Y_JITTER = 0.15
const HOT_ZONE_RADIUS = 1.2
const LABEL_LINE_BOTTOM = 0.25
const LABEL_LINE_TOP = 1.7

/** 名牌统一的暗银扁平主色（不再使用金属渐变） */
const LABEL_SILVER = '#c6cdda'
const LABEL_BG = '#1c2026'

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

function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function armAnchor(branchIndex: number, t: number) {
  const r = t * DISK_RADIUS
  const angle = (branchIndex / DISK_BRANCHES) * Math.PI * 2 + r * DISK_SPIN
  return { cx: Math.cos(angle) * r, cz: Math.sin(angle) * r, r, angle }
}

interface TierGeom {
  positions: Float32Array
  colors: Float32Array
}

interface ClusterGeometry {
  small: TierGeom
  medium: TierGeom
  large: TierGeom
  center: [number, number, number]
}

function buildCluster(cfg: ClusterConfig): ClusterGeometry {
  const rand = mulberry32(cfg.seed)
  const { cx, cz, angle } = armAnchor(cfg.branchIndex, cfg.t)

  const base = new THREE.Color(cfg.color)
  const highlight = new THREE.Color('#fff2c8')

  const tangent = angle + Math.PI / 2
  const tx = Math.cos(tangent)
  const tz = Math.sin(tangent)
  const nx = Math.cos(angle)
  const nz = Math.sin(angle)

  const makeTier = (count: number, brightBias: number): TierGeom => {
    const positions = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)
    for (let i = 0; i < count; i += 1) {
      const i3 = i * 3
      const u1 = Math.max(1e-6, rand())
      const u2 = rand()
      const g1 = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2)
      const g2 = Math.sqrt(-2 * Math.log(u1)) * Math.sin(2 * Math.PI * u2)
      const ax = g1 * CLUSTER_RADIUS * 0.9
      const az = g2 * CLUSTER_RADIUS * 0.55
      const dx = ax * tx + az * nx
      const dz = ax * tz + az * nz
      const dy = (rand() - 0.5) * 2 * CLUSTER_Y_JITTER

      positions[i3] = cx + dx
      positions[i3 + 1] = dy
      positions[i3 + 2] = cz + dz

      // 大粒子更偏"亮"，小粒子更偏主色
      const mixT = Math.min(1, brightBias + rand() * 0.3)
      const c = base.clone().lerp(highlight, mixT)
      colors[i3] = c.r
      colors[i3 + 1] = c.g
      colors[i3 + 2] = c.b
    }
    return { positions, colors }
  }

  return {
    small: makeTier(SMALL_COUNT, 0.02),
    medium: makeTier(MEDIUM_COUNT, 0.25),
    large: makeTier(LARGE_COUNT, 0.55),
    center: [cx, 0, cz],
  }
}

/** 圆形粒子贴图（径向渐变软边） */
function createRoundSpriteTexture(): THREE.Texture {
  if (typeof document === 'undefined') {
    return new THREE.Texture()
  }
  const size = 64
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  grad.addColorStop(0.0, 'rgba(255,255,255,1)')
  grad.addColorStop(0.45, 'rgba(255,255,255,0.85)')
  grad.addColorStop(1.0, 'rgba(255,255,255,0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, size, size)
  const texture = new THREE.CanvasTexture(canvas)
  texture.needsUpdate = true
  return texture
}

function TierPoints({
  geom,
  size,
  spriteMap,
}: {
  geom: TierGeom
  size: number
  spriteMap: THREE.Texture
}) {
  return (
    <points>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[geom.positions, 3]}
          count={geom.positions.length / 3}
        />
        <bufferAttribute
          attach="attributes-color"
          args={[geom.colors, 3]}
          count={geom.colors.length / 3}
        />
      </bufferGeometry>
      <pointsMaterial
        map={spriteMap}
        alphaMap={spriteMap}
        size={size}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        vertexColors
        transparent
        opacity={0.95}
      />
    </points>
  )
}

function Cluster({
  cfg,
  geom,
  spriteMap,
}: {
  cfg: ClusterConfig
  geom: ClusterGeometry
  spriteMap: THREE.Texture
}) {
  const enter = useGalleryStore((s) => s.enterConstellation)
  const locale = useGalleryStore((s) => s.locale)
  const constellations = useGalleryStore((s) => s.data?.constellations)
  const t = useT()

  const [cx, , cz] = geom.center

  // 优先取 DB 里对应 constellation 的多语言 name；没有则回落到字典的 awardNames
  const constellation = constellations?.find((c) => c.slug === cfg.slug)
  const label = constellation
    ? pickLocalized(constellation.name, constellation.nameEn, constellation.nameKo, locale)
    : (t.awardNames[cfg.slug] ?? cfg.label)

  const labelLine = useMemo(() => {
    const g = new THREE.BufferGeometry()
    const pos = new Float32Array([cx, LABEL_LINE_BOTTOM, cz, cx, LABEL_LINE_TOP, cz])
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    const m = new THREE.LineBasicMaterial({
      color: new THREE.Color('#d6dcea'),
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    })
    return new THREE.Line(g, m)
  }, [cx, cz])

  return (
    <group>
      <TierPoints geom={geom.small} size={0.055} spriteMap={spriteMap} />
      <TierPoints geom={geom.medium} size={0.09} spriteMap={spriteMap} />
      <TierPoints geom={geom.large} size={0.14} spriteMap={spriteMap} />

      <primitive object={labelLine} />

      <Html position={[cx, LABEL_LINE_TOP, cz]} distanceFactor={9} zIndexRange={[50, 0]}>
        {/* 外层用 translate(-50%, -100%) 让名牌底边中点锚定到线顶 */}
        <div style={{ transform: 'translate(-50%, -100%)' }}>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              enter(cfg.slug)
            }}
            onPointerOver={() => {
              document.body.style.cursor = 'pointer'
            }}
            onPointerOut={() => {
              document.body.style.cursor = ''
            }}
            className="group relative flex items-center gap-2.5 overflow-hidden whitespace-nowrap rounded-full border px-[18px] py-[9px] text-[12.5px] font-medium tracking-[0.26em] backdrop-blur-xl transition-all hover:-translate-y-0.5"
            style={{
              color: '#dfe5ef',
              borderColor: hexAlpha(LABEL_SILVER, 0.35),
              background: hexAlpha(LABEL_BG, 0.82),
              boxShadow: [
                'inset 0 0 0 1px rgba(255,255,255,0.04)',
                '0 6px 18px rgba(0,0,0,0.45)',
              ].join(','),
            }}
          >
            <span
              aria-hidden
              className="h-2 w-2 rounded-full"
              style={{
                backgroundColor: LABEL_SILVER,
                boxShadow: `0 0 6px ${hexAlpha(LABEL_SILVER, 0.45)}`,
              }}
            />
            <span>{label}</span>
            <span
              aria-hidden
              className="ml-0.5 text-[rgba(223,229,239,0.55)] transition-transform group-hover:translate-x-0.5"
            >
              →
            </span>
          </button>
        </div>
      </Html>

      <mesh
        position={geom.center}
        onClick={(e) => {
          e.stopPropagation()
          enter(cfg.slug)
        }}
        onPointerOver={() => {
          document.body.style.cursor = 'pointer'
        }}
        onPointerOut={() => {
          document.body.style.cursor = ''
        }}
      >
        <sphereGeometry args={[HOT_ZONE_RADIUS, 16, 16]} />
        <meshBasicMaterial transparent opacity={0.001} depthWrite={false} />
      </mesh>
    </group>
  )
}

export function OverviewConstellationClusters() {
  const geometries = useMemo(() => CLUSTERS.map(buildCluster), [])
  const spriteMap = useMemo(() => createRoundSpriteTexture(), [])

  return (
    <group>
      {CLUSTERS.map((cfg, i) => (
        <Cluster
          key={`${cfg.slug}-${cfg.branchIndex}`}
          cfg={cfg}
          geom={geometries[i]!}
          spriteMap={spriteMap}
        />
      ))}
    </group>
  )
}
