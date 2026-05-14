'use client'

import { Billboard, Html } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'

import { createPlanetOrbMaterial, hexToHueDegrees } from './planet-orb-material'

export interface ConstellationHotspotProps {
  name: string
  position: [number, number, number]
  color?: string
  onActivate: () => void
}

// 柔光 halo 的 shader：径向渐变的色纱
const haloVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`
const haloFragment = /* glsl */ `
  precision highp float;
  uniform vec3 uColor;
  uniform float uIntensity;
  varying vec2 vUv;
  void main() {
    float d = length(vUv - 0.5) * 2.0;
    float a = smoothstep(1.0, 0.0, d) * uIntensity;
    gl_FragColor = vec4(uColor * a, a);
  }
`

function createHaloMaterial(color: string) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uIntensity: { value: 0.55 },
    },
    vertexShader: haloVertex,
    fragmentShader: haloFragment,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
}

export function ConstellationHotspot({
  name,
  position,
  color = '#f5f7ff',
  onActivate,
}: ConstellationHotspotProps) {
  const groupRef = useRef<THREE.Group>(null)
  const coreRef = useRef<THREE.Mesh>(null)
  const [hovered, setHovered] = useState(false)

  const coreMat = useMemo(() => createPlanetOrbMaterial(hexToHueDegrees(color)), [color])
  const haloMat = useMemo(() => createHaloMaterial(color), [color])

  useEffect(() => {
    return () => {
      coreMat.dispose()
      haloMat.dispose()
    }
  }, [coreMat, haloMat])

  useFrame((_, delta) => {
    const u = coreMat.uniforms
    const uTime = u.uTime!
    const uRot = u.uRot!
    const uHover = u.uHover!
    const haloIntensity = haloMat.uniforms.uIntensity!
    uTime.value += delta
    uRot.value += delta * 0.25
    const target = hovered ? 1 : 0
    uHover.value += (target - uHover.value) * 0.1

    // 脉动呼吸 + hover 放大
    if (coreRef.current) {
      const t = uTime.value
      const pulse = 1 + Math.sin(t * 1.6 + position[0]) * 0.05
      const s = pulse * (hovered ? 1.25 : 1)
      coreRef.current.scale.setScalar(s)
    }
    // halo 更慢的呼吸
    const t = uTime.value
    haloIntensity.value = 0.45 + Math.sin(t * 1.1) * 0.15 + (hovered ? 0.25 : 0)
  })

  const CORE_SIZE = 1.4
  const HALO_SIZE = 3.6

  return (
    <group ref={groupRef} position={position}>
      <Billboard>
        {/* 外层柔光 halo */}
        <mesh material={haloMat}>
          <planeGeometry args={[HALO_SIZE, HALO_SIZE]} />
        </mesh>
        {/* 核心行星 */}
        <mesh
          ref={coreRef}
          material={coreMat}
          onClick={(e) => {
            e.stopPropagation()
            onActivate()
          }}
          onPointerOver={(e) => {
            e.stopPropagation()
            setHovered(true)
            document.body.style.cursor = 'pointer'
          }}
          onPointerOut={() => {
            setHovered(false)
            document.body.style.cursor = ''
          }}
        >
          <planeGeometry args={[CORE_SIZE, CORE_SIZE]} />
        </mesh>
      </Billboard>
      <Html center distanceFactor={8} position={[0, -0.95, 0]} pointerEvents="none">
        <div className="pointer-events-none whitespace-nowrap rounded-full bg-white/10 px-3 py-1 text-xs text-white backdrop-blur-md">
          {name}
        </div>
      </Html>
    </group>
  )
}
