'use client'

import { useSpring } from '@react-spring/three'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { useGalleryStore } from '@/lib/store/gallery-store'

const CAMERA = {
  overview: {
    position: [0, 3.5, 9] as [number, number, number],
    lookAt: [0, 0, 0] as [number, number, number],
  },
  // 进入星座时相机显著推进（z 从 9 → 4.5），形成明显的 zoom-in 推近感
  constellation: {
    position: [0, 1.1, 4.5] as [number, number, number],
    lookAt: [0, 0, 0] as [number, number, number],
  },
}

/**
 * CameraRig：根据 store 的 galaxyView 在总览 ↔ 星座内景之间 800ms 缓动切换。
 */
export function CameraRig() {
  const { camera } = useThree()
  const view = useGalleryStore((s) => s.galaxyView)
  const target = CAMERA[view.mode]
  const lookAtRef = useRef(new THREE.Vector3(...target.lookAt))

  const [, api] = useSpring<{
    position: [number, number, number]
    lookAt: [number, number, number]
  }>(() => ({
    position: CAMERA.overview.position,
    lookAt: CAMERA.overview.lookAt,
    // 点击冲进去的感觉：tension 高一点让前段速度更快
    config: { tension: 170, friction: 30 },
    onChange: ({ value }) => {
      const pos = value.position as [number, number, number]
      const look = value.lookAt as [number, number, number]
      camera.position.set(pos[0], pos[1], pos[2])
      lookAtRef.current.set(look[0], look[1], look[2])
    },
  }))

  useEffect(() => {
    api.start({ position: target.position, lookAt: target.lookAt })
  }, [view.mode, api, target.position, target.lookAt])

  useFrame(() => {
    camera.lookAt(lookAtRef.current)
  })

  return null
}
