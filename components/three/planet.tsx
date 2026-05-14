'use client'

import { Html } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'

import { createPlanetCoreMaterial, createPlanetShellMaterial } from './planet-orb-material'

export interface PlanetProps {
  label: string
  position: [number, number, number]
  kind: 'person' | 'department'
  color?: string
  radius?: number
  onActivate: () => void
}

export function Planet({
  label,
  position,
  kind,
  color = '#7aa2ff',
  radius = 0.5,
  onActivate,
}: PlanetProps) {
  const groupRef = useRef<THREE.Group>(null)
  const coreRef = useRef<THREE.Mesh>(null)
  const shellRef = useRef<THREE.Mesh>(null)
  const orbitRef = useRef<THREE.Mesh>(null)
  const [hovered, setHovered] = useState(false)
  const originY = position[1]

  const coreMaterial = useMemo(() => createPlanetCoreMaterial(color, kind), [color, kind])
  const shellMaterial = useMemo(() => createPlanetShellMaterial(color, kind), [color, kind])

  useEffect(() => {
    return () => {
      coreMaterial.dispose()
      shellMaterial.dispose()
    }
  }, [coreMaterial, shellMaterial])

  useFrame((_, delta) => {
    const coreTime = coreMaterial.uniforms.uTime!
    const shellTime = shellMaterial.uniforms.uTime!
    const coreHover = coreMaterial.uniforms.uHover!
    const shellHover = shellMaterial.uniforms.uHover!

    coreTime.value += delta
    shellTime.value += delta
    const target = hovered ? 1 : 0
    coreHover.value += (target - coreHover.value) * 0.1
    shellHover.value += (target - shellHover.value) * 0.1

    if (groupRef.current) {
      const t = coreTime.value
      groupRef.current.position.y = originY + Math.sin(t + position[0]) * 0.12
    }
    if (coreRef.current) {
      coreRef.current.rotation.y += delta * (kind === 'person' ? 0.28 : 0.18)
      coreRef.current.rotation.z = Math.sin(coreTime.value * 0.5 + position[2]) * 0.05
      const s = hovered ? 1.08 : 1
      coreRef.current.scale.setScalar(s)
    }
    if (shellRef.current) {
      shellRef.current.rotation.y -= delta * 0.14
      shellRef.current.rotation.x += delta * 0.05
    }
    if (orbitRef.current) {
      orbitRef.current.rotation.z += delta * 0.22
    }
  })

  const shellScale = kind === 'person' ? 1.08 : 1.12
  const showOrbit = kind === 'department'

  function handleHover(active: boolean) {
    setHovered(active)
    document.body.style.cursor = active ? 'pointer' : ''
  }

  return (
    <group
      ref={groupRef}
      position={position}
      onClick={(e) => {
        e.stopPropagation()
        onActivate()
      }}
      onPointerOver={(e) => {
        e.stopPropagation()
        handleHover(true)
      }}
      onPointerOut={() => {
        handleHover(false)
      }}
    >
      <group>
        <mesh ref={coreRef} material={coreMaterial} castShadow={false} receiveShadow={false}>
          <sphereGeometry args={[radius, 48, 48]} />
        </mesh>
        <mesh ref={shellRef} material={shellMaterial} scale={shellScale}>
          <sphereGeometry args={[radius, 36, 36]} />
        </mesh>
        {showOrbit ? (
          <mesh ref={orbitRef} rotation={[Math.PI * 0.38, 0.2, 0.6]}>
            <torusGeometry args={[radius * 1.42, radius * 0.026, 12, 96]} />
            <meshBasicMaterial color="#ffd89b" transparent opacity={hovered ? 0.7 : 0.38} />
          </mesh>
        ) : null}
      </group>
      <Html center distanceFactor={8} position={[0, -radius - 0.3, 0]} pointerEvents="none">
        <div className="pointer-events-none whitespace-nowrap rounded-full bg-white/10 px-3 py-1 text-xs text-white backdrop-blur">
          {label}
        </div>
      </Html>
    </group>
  )
}
