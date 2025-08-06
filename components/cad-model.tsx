"use client"

import { useGLTF } from "@react-three/drei"
import { useFrame } from "@react-three/fiber"
import { useRef, useMemo } from "react"
import { type Group, Vector3, Mesh, type MeshStandardMaterial } from "three"
import type { CADPart, ViewMode, CrossSection } from "@/types/cad"

interface CADModelProps {
  part: CADPart
  viewMode: ViewMode
  crossSection: CrossSection
  explodedView: boolean
  explodeDistance: number
  isSelected: boolean
  onSelect: () => void
}

export function CADModel({
  part,
  viewMode,
  crossSection,
  explodedView,
  explodeDistance,
  isSelected,
  onSelect,
}: CADModelProps) {
  const groupRef = useRef<Group>(null)
  const gltf = useGLTF(part.url)

  // Add error handling for GLTF loading
  if (!gltf || !gltf.scene) {
    console.error(`Failed to load model: ${part.url}`)
    return null
  }

  const { scene } = gltf

  // Calculate exploded position with null checks
  const explodedPosition = useMemo(() => {
    if (!part.transform || !part.transform.position) {
      console.warn(`Invalid transform data for part: ${part.id}`)
      return new Vector3(0, 0, 0)
    }

    const basePos = new Vector3(...part.transform.position)

    if (!explodedView) return basePos

    const center = new Vector3(-6.5, 29.88, 56.21) // Center between the two groups
    const direction = basePos.clone().sub(center).normalize()

    return basePos.clone().add(direction.multiplyScalar(explodeDistance))
  }, [part.transform, explodedView, explodeDistance, part.id])

  // Update materials based on view mode
  useFrame(() => {
    if (!groupRef.current) return

    groupRef.current.traverse((child) => {
      if (child instanceof Mesh && child.material) {
        const materials = Array.isArray(child.material) ? child.material : [child.material]

        materials.forEach((material) => {
          if (material) {
            material.wireframe = viewMode.wireframe
            material.transparent = viewMode.transparent || isSelected
            material.opacity = viewMode.transparent ? 0.5 : isSelected ? 0.8 : 1.0

            // Selection highlight - only for MeshStandardMaterial
            if ("emissive" in material && material.emissive) {
              const stdMaterial = material as MeshStandardMaterial
              if (isSelected) {
                stdMaterial.emissive.setHex(0x444444)
              } else {
                stdMaterial.emissive.setHex(0x000000)
              }
            }
          }
        })
      }
    })
  })

  if (!part.visible) return null

  return (
    <group
      ref={groupRef}
      position={explodedPosition}
      onClick={(e) => {
        e.stopPropagation()
        onSelect()
      }}
      onPointerOver={(e) => {
        e.stopPropagation()
        document.body.style.cursor = "pointer"
      }}
      onPointerOut={() => {
        document.body.style.cursor = "auto"
      }}
    >
      <primitive object={scene.clone()} />
    </group>
  )
}

// Preload all models
useGLTF.preload("/models/test_item/test_item_0.glb")
useGLTF.preload("/models/test_item/test_item_1.glb")
useGLTF.preload("/models/test_item/test_item_2.glb")
useGLTF.preload("/models/test_item/test_item_3.glb")
useGLTF.preload("/models/test_item/test_item_4.glb")
useGLTF.preload("/models/test_item/test_item_5.glb")
useGLTF.preload("/models/test_item/test_item_6.glb")
useGLTF.preload("/models/test_item/test_item_7.glb")
useGLTF.preload("/models/test_item/test_item_8.glb")
useGLTF.preload("/models/test_item/test_item_9.glb")
