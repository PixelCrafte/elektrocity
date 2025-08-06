"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Eye, EyeOff, Box, Layers, Scissors, RotateCcw, Download, Zap } from "lucide-react"
import type { CADPart, ViewMode, CrossSection } from "@/types/cad"

interface ControlPanelProps {
  parts: CADPart[]
  viewMode: ViewMode
  crossSection: CrossSection
  explodedView: boolean
  explodeDistance: number
  selectedParts: string[]
  onPartVisibilityToggle: (partId: string) => void
  onPartSelect: (partId: string) => void
  onViewModeChange: (mode: Partial<ViewMode>) => void
  onCrossSectionChange: (section: Partial<CrossSection>) => void
  onExplodedViewToggle: () => void
  onExplodeDistanceChange: (distance: number) => void
  onResetView: () => void
  onDownload: () => void
}

export function ControlPanel({
  parts,
  viewMode,
  crossSection,
  explodedView,
  explodeDistance,
  selectedParts,
  onPartVisibilityToggle,
  onPartSelect,
  onViewModeChange,
  onCrossSectionChange,
  onExplodedViewToggle,
  onExplodeDistanceChange,
  onResetView,
  onDownload,
}: ControlPanelProps) {
  const visibleParts = parts.filter((p) => p.visible).length
  const selectedCount = selectedParts.length

  return (
    <Card className="w-80 h-full flex flex-col">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2">
          <Box className="h-5 w-5" />
          CAD Controls
        </CardTitle>
        <div className="flex gap-2 text-sm text-muted-foreground">
          <Badge variant="secondary">{visibleParts} visible</Badge>
          <Badge variant="outline">{selectedCount} selected</Badge>
        </div>
      </CardHeader>

      <CardContent className="flex-1 space-y-6 overflow-hidden">
        {/* View Controls */}
        <div className="space-y-3">
          <h3 className="font-medium flex items-center gap-2">
            <Eye className="h-4 w-4" />
            View Mode
          </h3>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm">Wireframe</label>
              <Switch
                checked={viewMode.wireframe}
                onCheckedChange={(checked) => onViewModeChange({ wireframe: checked })}
              />
            </div>
            <div className="flex items-center justify-between">
              <label className="text-sm">Transparent</label>
              <Switch
                checked={viewMode.transparent}
                onCheckedChange={(checked) => onViewModeChange({ transparent: checked })}
              />
            </div>
          </div>
        </div>

        <Separator />

        {/* Exploded View */}
        <div className="space-y-3">
          <h3 className="font-medium flex items-center gap-2">
            <Zap className="h-4 w-4" />
            Exploded View
          </h3>
          <div className="flex items-center justify-between">
            <label className="text-sm">Enable</label>
            <Switch checked={explodedView} onCheckedChange={onExplodedViewToggle} />
          </div>
          {explodedView && (
            <div className="space-y-2">
              <label className="text-sm">Distance: {explodeDistance}</label>
              <Slider
                value={[explodeDistance]}
                onValueChange={(value) => onExplodeDistanceChange(value[0])}
                max={100}
                min={0}
                step={5}
                className="w-full"
              />
            </div>
          )}
        </div>

        <Separator />

        {/* Cross Section */}
        <div className="space-y-3">
          <h3 className="font-medium flex items-center gap-2">
            <Scissors className="h-4 w-4" />
            Cross Section
          </h3>
          <div className="flex items-center justify-between">
            <label className="text-sm">Enable</label>
            <Switch
              checked={crossSection.enabled}
              onCheckedChange={(checked) => onCrossSectionChange({ enabled: checked })}
            />
          </div>
          {crossSection.enabled && (
            <div className="space-y-2">
              <div className="flex gap-1">
                {(["x", "y", "z"] as const).map((plane) => (
                  <Button
                    key={plane}
                    variant={crossSection.plane === plane ? "default" : "outline"}
                    size="sm"
                    onClick={() => onCrossSectionChange({ plane })}
                    className="flex-1"
                  >
                    {plane.toUpperCase()}
                  </Button>
                ))}
              </div>
              <div className="space-y-1">
                <label className="text-sm">Position: {crossSection.position}</label>
                <Slider
                  value={[crossSection.position]}
                  onValueChange={(value) => onCrossSectionChange({ position: value[0] })}
                  max={100}
                  min={-100}
                  step={1}
                  className="w-full"
                />
              </div>
            </div>
          )}
        </div>

        <Separator />

        {/* Parts List */}
        <div className="space-y-3 flex-1 min-h-0">
          <h3 className="font-medium flex items-center gap-2">
            <Layers className="h-4 w-4" />
            Parts ({parts.length})
          </h3>
          <ScrollArea className="h-48">
            <div className="space-y-1">
              {parts.map((part) => (
                <div
                  key={part.id}
                  className={`flex items-center justify-between p-2 rounded-md border cursor-pointer transition-colors ${
                    selectedParts.includes(part.id) ? "bg-blue-50 border-blue-200" : "hover:bg-gray-50"
                  }`}
                  onClick={() => onPartSelect(part.id)}
                >
                  <span className="text-sm font-mono truncate flex-1">{part.name}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation()
                      onPartVisibilityToggle(part.id)
                    }}
                    className="h-6 w-6 p-0"
                  >
                    {part.visible ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                  </Button>
                </div>
              ))}
            </div>
          </ScrollArea>
        </div>

        <Separator />

        {/* Action Buttons */}
        <div className="space-y-2">
          <Button variant="outline" onClick={onResetView} className="w-full bg-transparent">
            <RotateCcw className="h-4 w-4 mr-2" />
            Reset View
          </Button>
          <Button onClick={onDownload} className="w-full">
            <Download className="h-4 w-4 mr-2" />
            Download Model
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
