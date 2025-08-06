"use client"

import { Canvas } from "@react-three/fiber"
import { OrbitControls, Environment, Grid, Html } from "@react-three/drei"
import { Suspense } from "react"
import type { CADPart, ViewMode, CrossSection } from "@/types/cad"
import { CADModel } from "./cad-model"
import { LoadingSpinner } from "./loading-spinner"
import { ErrorBoundary } from "react-error-boundary"

interface CADViewerProps {
  parts: CADPart[]
  viewMode: ViewMode
  crossSection: CrossSection
  explodedView: boolean
  explodeDistance: number
  selectedParts: string[]
  onPartSelect: (partId: string) => void
}

function ErrorFallback({ error, resetErrorBoundary }) {
  return (
    <div className="w-full h-full bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <p className="text-red-500">Something went wrong:</p>
        <pre>{error.message}</pre>
        <button onClick={resetErrorBoundary}>Try again</button>
      </div>
    </div>
  )
}

export function CADViewer({
  parts,
  viewMode,
  crossSection,
  explodedView,
  explodeDistance,
  selectedParts,
  onPartSelect,
}: CADViewerProps) {
  if (!parts || parts.length === 0) {
    return (
      <div className="w-full h-full bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-500">No parts to display</p>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full h-full bg-gray-50">
      <ErrorBoundary FallbackComponent={ErrorFallback}>
        <Canvas camera={{ position: [100, 100, 100], fov: 50 }} shadows gl={{ antialias: true, alpha: false }}>
          <Suspense
            fallback={
              <Html center>
                <LoadingSpinner />
              </Html>
            }
          >
            <Environment preset="studio" />
            <ambientLight intensity={0.4} />
            <directionalLight position={[50, 50, 50]} intensity={1} castShadow shadow-mapSize={[2048, 2048]} />
            <directionalLight position={[-50, 50, -50]} intensity={0.5} />

            <Grid
              args={[200, 200]}
              cellSize={5}
              cellThickness={0.5}
              cellColor="#6b7280"
              sectionSize={25}
              sectionThickness={1}
              sectionColor="#374151"
              fadeDistance={400}
              fadeStrength={1}
              followCamera={false}
              infiniteGrid={true}
            />

            {parts
              .filter((part) => part && part.id)
              .map((part) => (
                <CADModel
                  key={part.id}
                  part={part}
                  viewMode={viewMode}
                  crossSection={crossSection}
                  explodedView={explodedView}
                  explodeDistance={explodeDistance}
                  isSelected={selectedParts.includes(part.id)}
                  onSelect={() => onPartSelect(part.id)}
                />
              ))}

            <OrbitControls
              enablePan={true}
              enableZoom={true}
              enableRotate={true}
              dampingFactor={0.05}
              screenSpacePanning={false}
            />
          </Suspense>
        </Canvas>
      </ErrorBoundary>
    </div>
  )
}
