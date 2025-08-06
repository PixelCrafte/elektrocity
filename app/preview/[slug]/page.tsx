"use client"

import { useState, useEffect } from "react"
import { CADViewer } from "@/components/cad-viewer"
import { ControlPanel } from "@/components/control-panel"
import { LoadingSpinner } from "@/components/loading-spinner"
import type { CADPart, ViewMode, CrossSection, TransformData } from "@/types/cad"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Maximize2, Minimize2 } from "lucide-react"
import Link from "next/link"

interface PreviewPageProps {
  params: {
    slug: string
  }
}

export default function PreviewPage({ params }: PreviewPageProps) {
  const [parts, setParts] = useState<CADPart[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedParts, setSelectedParts] = useState<string[]>([])
  const [isFullscreen, setIsFullscreen] = useState(false)

  const [viewMode, setViewMode] = useState<ViewMode>({
    wireframe: false,
    transparent: false,
    solid: true,
  })

  const [crossSection, setCrossSection] = useState<CrossSection>({
    enabled: false,
    plane: "z",
    position: 0,
  })

  const [explodedView, setExplodedView] = useState(false)
  const [explodeDistance, setExplodeDistance] = useState(20)

  useEffect(() => {
    loadCADModel(params.slug)
  }, [params.slug])

  const loadCADModel = async (slug: string) => {
    try {
      setLoading(true)
      setError(null)

      // For demo purposes, we'll use the test_item data
      // In production, you'd fetch from your S3 bucket based on the slug
      const transformsResponse = await fetch("/models/test_item/transforms.json")

      if (!transformsResponse.ok) {
        throw new Error(`Failed to load transforms data: ${transformsResponse.status} ${transformsResponse.statusText}`)
      }

      const transformsText = await transformsResponse.text()
      if (!transformsText) {
        throw new Error("Empty transforms data received")
      }

      let transforms: TransformData
      try {
        transforms = JSON.parse(transformsText)
      } catch (parseError) {
        throw new Error("Invalid JSON in transforms data")
      }

      if (!transforms || typeof transforms !== "object") {
        throw new Error("Invalid transforms data format")
      }

      const transformEntries = Object.entries(transforms)
      if (transformEntries.length === 0) {
        throw new Error("No parts found in transforms data")
      }

      const loadedParts: CADPart[] = transformEntries
        .map(([filename, transform]) => {
          if (!transform || !transform.position || !transform.rotation_matrix) {
            console.warn(`Invalid transform data for ${filename}`)
            return null
          }

          return {
            id: filename.replace(".glb", ""),
            name: filename.replace(".glb", ""),
            url: `/models/test_item/${filename}`,
            transform,
            visible: true,
            selected: false,
          }
        })
        .filter(Boolean) as CADPart[]

      if (loadedParts.length === 0) {
        throw new Error("No valid parts could be loaded")
      }

      setParts(loadedParts)
    } catch (err) {
      console.error("Error loading CAD model:", err)
      setError(err instanceof Error ? err.message : "Failed to load CAD model")
    } finally {
      setLoading(false)
    }
  }

  const handlePartVisibilityToggle = (partId: string) => {
    setParts((prev) => prev.map((part) => (part.id === partId ? { ...part, visible: !part.visible } : part)))
  }

  const handlePartSelect = (partId: string) => {
    setSelectedParts((prev) => {
      if (prev.includes(partId)) {
        return prev.filter((id) => id !== partId)
      } else {
        return [...prev, partId]
      }
    })
  }

  const handleViewModeChange = (mode: Partial<ViewMode>) => {
    setViewMode((prev) => ({ ...prev, ...mode }))
  }

  const handleCrossSectionChange = (section: Partial<CrossSection>) => {
    setCrossSection((prev) => ({ ...prev, ...section }))
  }

  const handleResetView = () => {
    setViewMode({ wireframe: false, transparent: false, solid: true })
    setCrossSection({ enabled: false, plane: "z", position: 0 })
    setExplodedView(false)
    setExplodeDistance(20)
    setSelectedParts([])
  }

  const handleDownload = () => {
    // Placeholder for download functionality
    alert("Download functionality will be implemented by you later!")
  }

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner />
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-2">Error Loading Model</h1>
          <p className="text-gray-600 mb-4">{error}</p>
          <Link href="/">
            <Button variant="outline">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Go Back
            </Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-white border-b px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
          </Link>
          <h1 className="text-xl font-semibold">CAD Preview: {params.slug}</h1>
        </div>
        <Button variant="outline" size="sm" onClick={toggleFullscreen}>
          {isFullscreen ? <Minimize2 className="h-4 w-4 mr-2" /> : <Maximize2 className="h-4 w-4 mr-2" />}
          {isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
        </Button>
      </div>

      {/* Main Content */}
      <div className={`flex ${isFullscreen ? "fixed inset-0 top-16 z-50 bg-gray-100" : "h-[calc(100vh-4rem)]"}`}>
        {/* 3D Viewer */}
        <div className="flex-1">
          <CADViewer
            parts={parts}
            viewMode={viewMode}
            crossSection={crossSection}
            explodedView={explodedView}
            explodeDistance={explodeDistance}
            selectedParts={selectedParts}
            onPartSelect={handlePartSelect}
          />
        </div>

        {/* Control Panel */}
        {!isFullscreen && (
          <div className="border-l bg-white">
            <ControlPanel
              parts={parts}
              viewMode={viewMode}
              crossSection={crossSection}
              explodedView={explodedView}
              explodeDistance={explodeDistance}
              selectedParts={selectedParts}
              onPartVisibilityToggle={handlePartVisibilityToggle}
              onPartSelect={handlePartSelect}
              onViewModeChange={handleViewModeChange}
              onCrossSectionChange={handleCrossSectionChange}
              onExplodedViewToggle={() => setExplodedView(!explodedView)}
              onExplodeDistanceChange={setExplodeDistance}
              onResetView={handleResetView}
              onDownload={handleDownload}
            />
          </div>
        )}
      </div>
    </div>
  )
}
