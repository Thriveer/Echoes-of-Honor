'use client'

import { useEffect, useRef, useState } from 'react'
import { Billboard } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

import type { AwardData } from '@/lib/gallery-data'
import { pickLocalized } from '@/lib/i18n/pick'
import { useGalleryStore } from '@/lib/store/gallery-store'

/**
 * 子版块内的圆形员工头像牌（3D Billboard）。
 * 一张 CanvasTexture 画：外光晕 + 暗金环 + 员工头像（或姓名首字母）+ 下方姓名带。
 * onClick 通知 store 打开左侧荣誉详情框。
 */

const TEX_W = 256
const TEX_H = 360
const PLANE_W = 0.64
const PLANE_H = (PLANE_W * TEX_H) / TEX_W

interface HonoreeAvatarProps {
  award: AwardData
  position: [number, number, number]
  accent: string
  visible?: boolean
}

export function HonoreeAvatar({ award, position, accent, visible = true }: HonoreeAvatarProps) {
  const select = useGalleryStore((s) => s.selectHonoree)
  const isSelected = useGalleryStore((s) => s.honoree?.awardId === award.id)
  const anySelected = useGalleryStore((s) => s.honoree !== null)
  const locale = useGalleryStore((s) => s.locale)

  const meshRef = useRef<THREE.Mesh>(null)
  const worldPosRef = useRef(new THREE.Vector3())

  const person = award.person
  const displayName = person
    ? pickLocalized(person.name, person.nameEn, person.nameKo, locale)
    : pickLocalized(
        award.department?.name ?? '',
        award.department?.nameEn ?? null,
        award.department?.nameKo ?? null,
        locale,
      )
  const subtitle = person
    ? pickLocalized(
        person.departmentName ?? '',
        person.departmentNameEn,
        person.departmentNameKo,
        locale,
      )
    : ''
  const avatarUrl = person?.avatarUrl ?? null

  const [texture, setTexture] = useState<THREE.Texture | null>(null)

  useEffect(() => {
    let cancelled = false
    const initial = buildAvatarTexture({
      name: displayName,
      subtitle,
      accent,
      image: null,
    })
    setTexture(initial)

    if (!avatarUrl)
      return () => {
        cancelled = true
      }

    const img = new window.Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      if (cancelled) return
      const t = buildAvatarTexture({
        name: displayName,
        subtitle,
        accent,
        image: img,
      })
      setTexture(t)
    }
    img.src = avatarUrl

    return () => {
      cancelled = true
    }
  }, [displayName, subtitle, accent, avatarUrl])

  useFrame((state) => {
    const m = meshRef.current
    if (!m) return
    const t = state.clock.elapsedTime
    const active = isSelected
    const dim = !isSelected && anySelected
    const baseScale = !visible ? 0.65 : active ? 1.06 : dim ? 0.78 : 0.92
    const pulse = active ? Math.sin(t * 2.2) * 0.018 : 0

    // 相机距离感：近 → 放大，远 → 缩小
    m.getWorldPosition(worldPosRef.current)
    const camDist = state.camera.position.distanceTo(worldPosRef.current)
    const refDist = 4.8
    const perspectiveBoost = THREE.MathUtils.clamp((refDist / camDist) ** 0.55, 0.68, 1.18)

    // 屏幕占比上限：以"合作王陈一"（z=2.4，camDist≈2.18，scale=1.75）为基准。
    // 员工屏幕宽度 ∝ scale / camDist，限制 scale ≤ SCREEN_RATIO_CAP * camDist
    // 即任何员工的屏幕占比都不超过陈一，避免太靠近相机时撑出视窗。
    const SCREEN_RATIO_CAP = 0.34
    const screenCapScale = Math.max(0.52, SCREEN_RATIO_CAP * camDist)

    const desired = (baseScale + pulse) * perspectiveBoost
    const finalScale = Math.min(desired, screenCapScale)

    const cur = m.scale.x
    const next = THREE.MathUtils.lerp(cur, finalScale, 0.06)
    m.scale.setScalar(next)

    const mat = m.material as THREE.MeshBasicMaterial
    if (mat) {
      const targetOpacity = !visible ? 0 : dim ? 0.35 : 1
      mat.opacity = THREE.MathUtils.lerp(mat.opacity, targetOpacity, 0.04)
    }
  })

  if (!texture) return null

  return (
    <Billboard position={position}>
      <mesh
        ref={meshRef}
        onClick={(e) => {
          if (!visible) return
          e.stopPropagation()
          select(award.id)
        }}
        onPointerOver={() => {
          if (!visible) return
          document.body.style.cursor = 'pointer'
        }}
        onPointerOut={() => {
          document.body.style.cursor = ''
        }}
      >
        <planeGeometry args={[PLANE_W, PLANE_H]} />
        <meshBasicMaterial map={texture} transparent depthWrite={false} opacity={0} />
      </mesh>
    </Billboard>
  )
}

// --- Canvas texture builder ---------------------------------------------------

interface BuildArgs {
  name: string
  subtitle: string
  accent: string
  image: HTMLImageElement | null
}

function buildAvatarTexture({ name, subtitle, accent, image }: BuildArgs): THREE.Texture {
  if (typeof document === 'undefined') return new THREE.Texture()
  const canvas = document.createElement('canvas')
  canvas.width = TEX_W
  canvas.height = TEX_H
  const ctx = canvas.getContext('2d')!
  ctx.clearRect(0, 0, TEX_W, TEX_H)

  const cx = TEX_W / 2
  const cy = TEX_W / 2 // circle anchored at top-square
  const R = TEX_W * 0.36

  // 外层光晕（暗金）
  const glow = ctx.createRadialGradient(cx, cy, R * 0.4, cx, cy, R * 1.3)
  glow.addColorStop(0, hexWithAlpha(accent, 0.45))
  glow.addColorStop(0.5, hexWithAlpha(accent, 0.18))
  glow.addColorStop(1, hexWithAlpha(accent, 0))
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, TEX_W, TEX_W * 1.05)

  // 背景圆盘（暗金渐变底）
  ctx.save()
  ctx.beginPath()
  ctx.arc(cx, cy, R * 0.98, 0, Math.PI * 2)
  ctx.clip()
  const bg = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R)
  bg.addColorStop(0, '#24180a')
  bg.addColorStop(0.5, '#120b05')
  bg.addColorStop(1, '#0a0704')
  ctx.fillStyle = bg
  ctx.fillRect(cx - R, cy - R, R * 2, R * 2)

  if (image && image.complete && image.naturalWidth > 0) {
    // cover-fit 绘图
    const ar = image.naturalWidth / image.naturalHeight
    let dw = R * 2
    let dh = R * 2
    if (ar > 1) dw = dh * ar
    else dh = dw / ar
    const dx = cx - dw / 2
    const dy = cy - dh / 2
    try {
      ctx.drawImage(image, dx, dy, dw, dh)
    } catch {
      drawInitials(ctx, cx, cy, R, name, accent)
    }
  } else {
    drawInitials(ctx, cx, cy, R, name, accent)
  }
  ctx.restore()

  // 内亮线（浅金高光）
  ctx.beginPath()
  ctx.arc(cx, cy, R * 0.985, 0, Math.PI * 2)
  ctx.strokeStyle = 'rgba(247,220,160,0.55)'
  ctx.lineWidth = TEX_W * 0.006
  ctx.stroke()

  // 暗金外环（双环）
  ctx.beginPath()
  ctx.arc(cx, cy, R * 1.01, 0, Math.PI * 2)
  ctx.strokeStyle = hexWithAlpha('#d4a64a', 0.95)
  ctx.lineWidth = TEX_W * 0.018
  ctx.stroke()

  ctx.beginPath()
  ctx.arc(cx, cy, R * 1.06, 0, Math.PI * 2)
  ctx.strokeStyle = 'rgba(139,100,40,0.55)'
  ctx.lineWidth = TEX_W * 0.006
  ctx.stroke()

  // 下方姓名铭牌：姓名更醒目，部门独立成小一号说明行，避免挤在一起。
  const bandY = TEX_W + 12
  const bandH = TEX_H - bandY - 14
  const bandX = TEX_W * 0.1
  const bandW = TEX_W - bandX * 2

  roundRect(ctx, bandX, bandY, bandW, bandH, 18)
  const bandGrad = ctx.createLinearGradient(bandX, bandY, bandX, bandY + bandH)
  bandGrad.addColorStop(0, 'rgba(30,22,10,0.88)')
  bandGrad.addColorStop(0.55, 'rgba(14,10,5,0.92)')
  bandGrad.addColorStop(1, 'rgba(8,6,4,0.94)')
  ctx.fillStyle = bandGrad
  ctx.fill()
  ctx.strokeStyle = 'rgba(212,166,74,0.55)'
  ctx.lineWidth = 1.2
  ctx.stroke()

  const bandShine = ctx.createLinearGradient(bandX + 10, bandY, bandX + bandW - 10, bandY)
  bandShine.addColorStop(0, 'rgba(255,240,200,0)')
  bandShine.addColorStop(0.5, 'rgba(255,240,200,0.42)')
  bandShine.addColorStop(1, 'rgba(255,240,200,0)')
  ctx.fillStyle = bandShine
  ctx.fillRect(bandX + 14, bandY, bandW - 28, 1.2)

  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = '#f7dca0'
  const nameFs = measureFit(ctx, name, bandW * 0.84, 30, '700')
  ctx.font = `bold ${nameFs}px -apple-system, BlinkMacSystemFont, "PingFang SC", "Noto Sans KR", sans-serif`
  ctx.shadowColor = hexWithAlpha(accent, 0.45)
  ctx.shadowBlur = 8
  ctx.fillText(name || '—', TEX_W / 2, bandY + (subtitle ? 28 : bandH / 2))
  ctx.shadowBlur = 0

  if (subtitle) {
    ctx.fillStyle = 'rgba(226,196,128,0.86)'
    const subFs = Math.min(16, measureFit(ctx, subtitle, bandW * 0.86, 16, '500'))
    ctx.font = `${subFs}px -apple-system, BlinkMacSystemFont, "PingFang SC", "Noto Sans KR", sans-serif`
    ctx.fillText(subtitle, TEX_W / 2, bandY + 55)
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.needsUpdate = true
  tex.anisotropy = 8
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function drawInitials(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  R: number,
  name: string,
  accent: string,
) {
  const initials = pickInitials(name)
  ctx.fillStyle = accent
  ctx.globalAlpha = 0.92
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = `600 ${R * 0.85}px -apple-system, BlinkMacSystemFont, "PingFang SC", "Noto Sans KR", sans-serif`
  ctx.fillText(initials, cx, cy + R * 0.02)
  ctx.globalAlpha = 1
}

function pickInitials(name: string): string {
  const trimmed = (name || '').trim()
  if (!trimmed) return '?'
  // 中日韩字符：取首 1 个
  if (/[\u4e00-\u9fff\uac00-\ud7af]/.test(trimmed[0]!)) {
    return trimmed.slice(0, 1)
  }
  // 英文：取前 2 个单词首字母
  const parts = trimmed.split(/\s+/).filter(Boolean)
  if (parts.length >= 2) return (parts[0]![0]! + parts[1]![0]!).toUpperCase()
  return trimmed.slice(0, 2).toUpperCase()
}

function measureFit(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  defaultFs: number,
  weight: string,
): number {
  if (!text) return defaultFs
  let fs = defaultFs
  for (let i = 0; i < 6; i += 1) {
    ctx.font = `${weight} ${fs}px -apple-system, BlinkMacSystemFont, "PingFang SC", "Noto Sans KR", sans-serif`
    if (ctx.measureText(text).width <= maxWidth) return fs
    fs -= 2
    if (fs <= 10) return 10
  }
  return fs
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const rr = Math.min(r, h / 2, w / 2)
  ctx.beginPath()
  ctx.moveTo(x + rr, y)
  ctx.arcTo(x + w, y, x + w, y + h, rr)
  ctx.arcTo(x + w, y + h, x, y + h, rr)
  ctx.arcTo(x, y + h, x, y, rr)
  ctx.arcTo(x, y, x + w, y, rr)
  ctx.closePath()
}

function hexWithAlpha(hex: string, a: number): string {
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
