'use client'

import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

import { GalaxyDisk } from './galaxy-disk'
import { OverviewConstellationClusters } from './overview-constellation-clusters'
import type { RenderQuality } from './galaxy-scene'

/**
 * 整盘（粒子 + 5 簇星座高亮）由父级 group 公转 + 鼠标拖拽旋转。
 */
const VORTEX_OMEGA = 0.012
// 每像素对应的弧度；数值越大拖得越灵敏
const DRAG_SENSITIVITY = 0.006
// 释放后惯性衰减系数（每帧 ×）
const VELOCITY_DAMPING = 0.92
// 俯仰角上下限，避免把银河翻到背面
const MAX_TILT = 0.9
// 拖拽阈值：小于该位移当作点击，不改变旋转
const DRAG_THRESHOLD = 4

/**
 * 荣誉银河总览：主漩涡粒子盘 + 5 处星座感高亮簇（带奖项名牌子）。
 */
export function OverviewGalaxyVortex({ quality = 'lite' }: { quality?: RenderQuality }) {
  const groupRef = useRef<THREE.Group>(null)
  const { gl } = useThree()

  const isDown = useRef(false)
  const isDragging = useRef(false)
  const startPoint = useRef({ x: 0, y: 0 })
  const lastPoint = useRef({ x: 0, y: 0 })
  const velY = useRef(0)
  const velX = useRef(0)

  useEffect(() => {
    const el = gl.domElement
    el.style.cursor = 'grab'
    el.style.touchAction = 'none'

    const onDown = (e: PointerEvent) => {
      isDown.current = true
      isDragging.current = false
      startPoint.current = { x: e.clientX, y: e.clientY }
      lastPoint.current = { x: e.clientX, y: e.clientY }
      velY.current = 0
      velX.current = 0
    }

    const onMove = (e: PointerEvent) => {
      if (!isDown.current || !groupRef.current) return

      if (!isDragging.current) {
        const totalDx = e.clientX - startPoint.current.x
        const totalDy = e.clientY - startPoint.current.y
        if (Math.hypot(totalDx, totalDy) < DRAG_THRESHOLD) return
        isDragging.current = true
        el.style.cursor = 'grabbing'
      }

      const dx = e.clientX - lastPoint.current.x
      const dy = e.clientY - lastPoint.current.y
      lastPoint.current = { x: e.clientX, y: e.clientY }

      const deltaY = dx * DRAG_SENSITIVITY
      const deltaX = dy * DRAG_SENSITIVITY

      groupRef.current.rotation.y += deltaY
      groupRef.current.rotation.x = THREE.MathUtils.clamp(
        groupRef.current.rotation.x + deltaX,
        -MAX_TILT,
        MAX_TILT,
      )

      velY.current = deltaY
      velX.current = deltaX
    }

    const onUp = () => {
      if (!isDown.current) return
      isDown.current = false
      if (isDragging.current) {
        el.style.cursor = 'grab'
      }
    }

    el.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)

    return () => {
      el.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
      el.style.cursor = ''
      el.style.touchAction = ''
    }
  }, [gl])

  useFrame((_, d) => {
    const group = groupRef.current
    if (!group) return

    if (isDown.current && isDragging.current) {
      return
    }

    group.rotation.y += velY.current
    group.rotation.x = THREE.MathUtils.clamp(group.rotation.x + velX.current, -MAX_TILT, MAX_TILT)
    velY.current *= VELOCITY_DAMPING
    velX.current *= VELOCITY_DAMPING

    group.rotation.y += d * VORTEX_OMEGA
  })

  return (
    <group ref={groupRef}>
      <GalaxyDisk
        count={quality === 'lite' ? 9000 : 16000}
        radius={7.8}
        branches={5}
        spin={1.22}
        randomness={0.38}
        randomnessPower={2.8}
        insideColor="#ffefd2"
        outsideColor="#4a6bc7"
        shape="spiral"
        rotationSpeed={0}
        size={quality === 'lite' ? 0.032 : 0.027}
      />
      <OverviewConstellationClusters />
    </group>
  )
}
