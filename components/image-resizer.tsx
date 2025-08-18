"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { FileDropzone } from "./file-dropzone"
import { ProgressLoader } from "./progress-loader"
import { useFileProcessing } from "@/hooks/use-file-processing"
import { SUPPORTED_IMAGE_TYPES, fileManager } from "@/lib/fileUtils"
import { getImageDimensions } from "@/lib/imageUtils"
import { Maximize, Download, RotateCcw, Link } from "lucide-react"

export default function ImageResizer() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [originalDimensions, setOriginalDimensions] = useState<{ width: number; height: number } | null>(null)
  const [width, setWidth] = useState("")
  const [height, setHeight] = useState("")
  const [maintainAspectRatio, setMaintainAspectRatio] = useState(true)
  const [resizeMode, setResizeMode] = useState<"pixels" | "percentage">("pixels")

  const { isProcessing, progress, status, message, results, resizeImage, reset } = useFileProcessing()

  const handleFileSelect = async (files: File[]) => {
    if (files.length > 0) {
      const file = files[0]
      setSelectedFile(file)
      reset()

      try {
        const dimensions = await getImageDimensions(file)
        setOriginalDimensions(dimensions)
        setWidth(dimensions.width.toString())
        setHeight(dimensions.height.toString())
      } catch (error) {
        console.error("Failed to get image dimensions:", error)
      }
    }
  }

  const handleWidthChange = (value: string) => {
    setWidth(value)
    if (maintainAspectRatio && originalDimensions && value) {
      const newWidth = Number.parseInt(value)
      if (!isNaN(newWidth)) {
        const aspectRatio = originalDimensions.width / originalDimensions.height
        const newHeight = Math.round(newWidth / aspectRatio)
        setHeight(newHeight.toString())
      }
    }
  }

  const handleHeightChange = (value: string) => {
    setHeight(value)
    if (maintainAspectRatio && originalDimensions && value) {
      const newHeight = Number.parseInt(value)
      if (!isNaN(newHeight)) {
        const aspectRatio = originalDimensions.width / originalDimensions.height
        const newWidth = Math.round(newHeight * aspectRatio)
        setWidth(newWidth.toString())
      }
    }
  }

  const handlePercentageChange = (percentage: string) => {
    if (!originalDimensions || !percentage) return
    const percentValue = Number.parseInt(percentage)
    if (isNaN(percentValue)) return
    const percent = percentValue / 100
    const newWidth = Math.round(originalDimensions.width * percent)
    const newHeight = Math.round(originalDimensions.height * percent)
    setWidth(newWidth.toString())
    setHeight(newHeight.toString())
  }

  const handleResize = async () => {
    if (!selectedFile || !width || !height) return
    await resizeImage(selectedFile, Number.parseInt(width), Number.parseInt(height), maintainAspectRatio)
  }

  const handleDownload = () => {
    if (results.length === 0 || !selectedFile) return
    const filename = fileManager.generateFilename(selectedFile.name, `resized_${width}x${height}`, ".png")
    fileManager.downloadFile(results[0], filename)
  }

  const handleReset = () => {
    setSelectedFile(null)
    setOriginalDimensions(null)
    setWidth("")
    setHeight("")
    reset()
  }

  const presetSizes = [
    { label: "Instagram Square", width: 1080, height: 1080 },
    { label: "Instagram Story", width: 1080, height: 1920 },
    { label: "Facebook Cover", width: 1200, height: 630 },
  ]

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Maximize className="h-5 w-5 text-primary" />
            <span>Image Resizer</span>
          </CardTitle>
          <CardDescription>Resize images while maintaining quality and aspect ratio</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {!selectedFile && (
            <FileDropzone
              onFilesSelected={handleFileSelect}
              acceptedFileTypes={SUPPORTED_IMAGE_TYPES}
              maxFiles={1}
              multiple={false}
              title="Drop an image file here"
              description="Select one image to resize"
            />
          )}

          {selectedFile && originalDimensions && (
            <div className="space-y-6">
              <div className="p-4 bg-muted/30 rounded-lg">
                <h4 className="font-medium text-foreground mb-2">Original Image</h4>
                <p className="text-sm text-muted-foreground">
                  {selectedFile.name} • {originalDimensions.width} × {originalDimensions.height} pixels •{" "}
                  {fileManager.formatFileSize(selectedFile.size)}
                </p>
              </div>

              <div className="flex items-center space-x-4">
                <Label>Resize Mode:</Label>
                <div className="flex items-center space-x-2">
                  <Button variant={resizeMode === "pixels" ? "default" : "outline"} size="sm" onClick={() => setResizeMode("pixels")}>Pixels</Button>
                  <Button variant={resizeMode === "percentage" ? "default" : "outline"} size="sm" onClick={() => setResizeMode("percentage")}>Percentage</Button>
                </div>
              </div>

              {resizeMode === 'pixels' ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2"><Label htmlFor="width">Width (pixels)</Label><Input id="width" type="number" value={width} onChange={(e) => handleWidthChange(e.target.value)} placeholder="Width"/></div>
                    <div className="space-y-2"><Label htmlFor="height">Height (pixels)</Label><Input id="height" type="number" value={height} onChange={(e) => handleHeightChange(e.target.value)} placeholder="Height"/></div>
                  </div>
                  <div className="flex items-center space-x-2"><Switch id="aspect-ratio" checked={maintainAspectRatio} onCheckedChange={setMaintainAspectRatio} /><Label htmlFor="aspect-ratio" className="flex items-center space-x-2"><Link className="h-4 w-4" /><span>Maintain aspect ratio</span></Label></div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="space-y-2"><Label>Resize Percentage</Label><div className="grid grid-cols-2 md:grid-cols-4 gap-2">{[25, 50, 75, 150].map((p) => (<Button key={p} variant="outline" size="sm" onClick={() => handlePercentageChange(p.toString())}>{p}%</Button>))}</div></div>
                  <div className="space-y-2"><Label>Custom Percentage</Label><Input type="number" placeholder="Enter percentage" onChange={(e) => handlePercentageChange(e.target.value)}/></div>
                </div>
              )}

              <div className="space-y-2">
                <Label>Quick Presets</Label>
                <Select onValueChange={(v) => { const p = presetSizes.find(p => p.label === v); if (p) { setWidth(p.width.toString()); setHeight(p.height.toString()); }}}>
                  <SelectTrigger><SelectValue placeholder="Choose a preset size" /></SelectTrigger>
                  <SelectContent>{presetSizes.map(p => (<SelectItem key={p.label} value={p.label}>{p.label} ({p.width} × {p.height})</SelectItem>))}</SelectContent>
                </Select>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <Button onClick={handleResize} disabled={isProcessing || !width || !height} className="flex-1">
                  {isProcessing ? "Resizing..." : "Resize Image"}
                </Button>
                {results.length > 0 && (
                  <Button onClick={handleDownload} variant="outline" className="flex items-center space-x-2 bg-transparent"><Download className="h-4 w-4" /><span>Download</span></Button>
                )}
                <Button onClick={handleReset} variant="outline" className="flex items-center space-x-2 bg-transparent"><RotateCcw className="h-4 w-4" /><span>Reset</span></Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
      <ProgressLoader isVisible={isProcessing} progress={progress} status={status} message={message} fileName={selectedFile?.name} />
    </div>
  )
}

export { ImageResizer }
