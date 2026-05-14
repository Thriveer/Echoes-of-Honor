'use client'

import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

/** 圆形粒子贴图（径向渐变软边），模块级单例：所有 GalaxyDisk 共用同一张纹理。 */
let _roundSprite: THREE.Texture | null = null
function getRoundSprite(): THREE.Texture {
  if (_roundSprite) return _roundSprite
  if (typeof document === 'undefined') {
    _roundSprite = new THREE.Texture()
    return _roundSprite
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
  const tex = new THREE.CanvasTexture(canvas)
  tex.needsUpdate = true
  _roundSprite = tex
  return tex
}

/**
 * 参数化宇宙粒子系统，支持 4 种形状：
 * - 'spiral'  银河旋臂（默认，overview / 合作王）
 * - 'ring'    环形星云（优秀员工）
 * - 'sphere'  球状星团（优秀部门）
 * - 'helix'   双螺旋（收益改善奖）
 */
export type GalaxyShape = 'spiral' | 'ring' | 'sphere' | 'helix'

export interface GalaxyDiskProps {
  count?: number
  radius?: number
  branches?: number
  spin?: number
  randomness?: number
  randomnessPower?: number
  insideColor?: string
  outsideColor?: string
  shape?: GalaxyShape
  rotationSpeed?: number
  size?: number
}

export function GalaxyDisk({
  count = 12000,
  radius = 6,
  branches = 4,
  spin = 1.1,
  randomness = 0.35,
  randomnessPower = 3,
  insideColor = '#ffd9a3',
  outsideColor = '#7aa2ff',
  shape = 'spiral',
  rotationSpeed = 0.035,
  size = 0.03,
}: GalaxyDiskProps) {
  const pointsRef = useRef<THREE.Points>(null)

  const { positions, colors } = useMemo(() => {
    const positions = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)
    const inside = new THREE.Color(insideColor)
    const outside = new THREE.Color(outsideColor)

    const signedPow = (r: number) =>
      Math.pow(Math.random(), randomnessPower) * (Math.random() < 0.5 ? 1 : -1) * randomness * r

    for (let i = 0; i < count; i += 1) {
      const i3 = i * 3
      let x = 0
      let y = 0
      let z = 0
      let mixT = 0

      if (shape === 'spiral') {
        const r = Math.random() * radius
        const branchAngle = ((i % branches) / branches) * Math.PI * 2
        const spinAngle = r * spin
        x = Math.cos(branchAngle + spinAngle) * r + signedPow(r)
        y = signedPow(r) * 0.3
        z = Math.sin(branchAngle + spinAngle) * r + signedPow(r)
        mixT = r / radius
      } else if (shape === 'ring') {
        // 环形：半径集中在 0.75R，薄盘
        const theta = Math.random() * Math.PI * 2
        const rr = radius * (0.7 + (Math.random() - 0.5) * 0.28)
        x = Math.cos(theta) * rr + signedPow(rr) * 0.4
        y = signedPow(rr) * 0.15
        z = Math.sin(theta) * rr + signedPow(rr) * 0.4
        mixT = Math.abs(rr / radius)
      } else if (shape === 'sphere') {
        // 球状星团：体积均匀 + 径向噪声（外稀内密）
        const u = Math.random()
        const v = Math.random()
        const theta = Math.acos(2 * u - 1)
        const phi = 2 * Math.PI * v
        const rr = radius * Math.pow(Math.random(), 0.55)
        x = rr * Math.sin(theta) * Math.cos(phi)
        y = rr * Math.cos(theta)
        z = rr * Math.sin(theta) * Math.sin(phi)
        mixT = rr / radius
      } else {
        // helix 双螺旋：沿 y 轴缠绕，两根反向
        const t = Math.random() // 0..1
        const yy = (t - 0.5) * radius * 2.2
        const turns = 3.2
        const angle = t * Math.PI * 2 * turns + (i % 2 === 0 ? 0 : Math.PI)
        const rr = radius * 0.55 + signedPow(radius) * 0.25
        x = Math.cos(angle) * rr
        y = yy + signedPow(radius) * 0.2
        z = Math.sin(angle) * rr
        mixT = Math.abs(yy) / (radius * 1.1)
      }

      positions[i3] = x
      positions[i3 + 1] = y
      positions[i3 + 2] = z

      const mixed = inside.clone().lerp(outside, Math.min(1, mixT))
      colors[i3] = mixed.r
      colors[i3 + 1] = mixed.g
      colors[i3 + 2] = mixed.b
    }
    return { positions, colors }
  }, [count, radius, branches, spin, randomness, randomnessPower, insideColor, outsideColor, shape])

  useFrame((_, delta) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y += delta * rotationSpeed
    }
  })

  const spriteMap = useMemo(() => getRoundSprite(), [])

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
          count={positions.length / 3}
        />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} count={colors.length / 3} />
      </bufferGeometry>
      <pointsMaterial
        size={size}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        vertexColors
        transparent
        map={spriteMap}
        alphaMap={spriteMap}
        alphaTest={0.01}
      />
    </points>
  )
}
