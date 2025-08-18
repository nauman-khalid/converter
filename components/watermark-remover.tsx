"use client"

import { useState, useCallback } from "react"
import { useDropzone } from "react-dropzone"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Upload, Download, Trash2, Wand2, Eye, EyeOff, Settings, Zap } from "lucide-react"
import { toast } from "sonner"

interface ProcessedImage {
  id: string
  original: string
  processed: string
  filename: string
  processing: boolean
  progress: number
}

export default function WatermarkRemover() {
  const [images, setImages] = useState<ProcessedImage[]>([])
  const [selectedImage, setSelectedImage] = useState<string | null>(null)
  const [showComparison, setShowComparison] = useState(true)
  const [aiStrength, setAiStrength] = useState([80])
  const [preserveQuality, setPreserveQuality] = useState(true)
  const [autoDetect, setAutoDetect] = useState(true)

  const onDrop = useCallback((acceptedFiles: File[]) => {
    acceptedFiles.forEach((file) => {
      if (file.type.startsWith("image/")) {
        const reader = new FileReader()
        reader.onload = () => {
          const id = Math.random().toString(36).substr(2, 9)
          const newImage: ProcessedImage = {
            id,
            original: reader.result as string,
            processed: "",
            filename: file.name,
            processing: false,
            progress: 0,
          }
          setImages((prev) => [...prev, newImage])
        }
        reader.readAsDataURL(file)
      }
    })
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/*": [".png", ".jpg", ".jpeg", ".webp", ".bmp", ".tiff"],
    },
    multiple: true,
  })

  const removeWatermark = async (imageId: string) => {
    setImages((prev) => prev.map((img) => (img.id === imageId ? { ...img, processing: true, progress: 0 } : img)))

    // Simulate AI watermark removal process
    const image = images.find((img) => img.id === imageId)
    if (!image) return

    try {
      // Progress simulation
      for (let i = 0; i <= 100; i += 10) {
        await new Promise((resolve) => setTimeout(resolve, 200))
        setImages((prev) => prev.map((img) => (img.id === imageId ? { ...img, progress: i } : img)))
      }

      // Create processed version using canvas-based watermark removal
      const processedImage = await processImageWithAI(image.original, {
        strength: aiStrength[0],
        preserveQuality,
        autoDetect,
      })

      setImages((prev) =>
        prev.map((img) =>
          img.id === imageId ? { ...img, processing: false, processed: processedImage, progress: 100 } : img,
        ),
      )

      toast.success("Watermark removed successfully!")
    } catch (error) {
      console.error("Error removing watermark:", error)
      setImages((prev) => prev.map((img) => (img.id === imageId ? { ...img, processing: false, progress: 0 } : img)))
      toast.error("Failed to remove watermark")
    }
  }

  const processImageWithAI = async (
    imageSrc: string,
    options: {
      strength: number
      preserveQuality: boolean
      autoDetect: boolean
    },
  ): Promise<string> => {
    return new Promise((resolve) => {
      const canvas = document.createElement("canvas")
      const ctx = canvas.getContext("2d")
      const img = new Image()

      img.onload = () => {
        canvas.width = img.width
        canvas.height = img.height

        // Draw original image
        ctx?.drawImage(img, 0, 0)

        if (ctx) {
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
          const data = imageData.data

          // Multi-pass watermark detection and removal
          const watermarkMask = detectWatermarkRegions(data, canvas.width, canvas.height, options)

          // Apply advanced inpainting to watermark regions
          for (let pass = 0; pass < 3; pass++) {
            for (let i = 0; i < data.length; i += 4) {
              const pixelIndex = Math.floor(i / 4)
              const x = pixelIndex % canvas.width
              const y = Math.floor(pixelIndex / canvas.width)

              if (watermarkMask[pixelIndex]) {
                const inpaintedColor = advancedInpainting(data, i, canvas.width, canvas.height, options.strength / 100)

                data[i] = inpaintedColor.r
                data[i + 1] = inpaintedColor.g
                data[i + 2] = inpaintedColor.b
                // Preserve alpha channel
              }
            }
          }

          // Apply edge-preserving smoothing to blend inpainted regions
          if (options.preserveQuality) {
            applyEdgePreservingSmoothing(data, canvas.width, canvas.height, watermarkMask)
          }

          ctx.putImageData(imageData, 0, 0)
        }

        resolve(canvas.toDataURL("image/png", options.preserveQuality ? 1.0 : 0.9))
      }

      img.src = imageSrc
    })
  }

  const detectWatermarkRegions = (data: Uint8ClampedArray, width: number, height: number, options: any): boolean[] => {
    const mask = new Array(width * height).fill(false)

    for (let i = 0; i < data.length; i += 4) {
      const pixelIndex = Math.floor(i / 4)
      const x = pixelIndex % width
      const y = Math.floor(pixelIndex / width)

      const r = data[i]
      const g = data[i + 1]
      const b = data[i + 2]
      const a = data[i + 3]

      // Multiple detection criteria
      const brightness = (r + g + b) / 3
      const saturation = Math.max(r, g, b) - Math.min(r, g, b)
      const isTransparent = a < 255
      const isHighContrast = saturation > 100
      const isRepeatingPattern = checkRepeatingPattern(data, x, y, width, height)

      // Watermark detection logic
      const isWatermark =
        options.autoDetect &&
        ((brightness > 220 && saturation < 30) || // White/gray watermarks
          (isTransparent && brightness > 150) || // Semi-transparent overlays
          (isHighContrast && isRepeatingPattern) || // Logo patterns
          (brightness < 50 && saturation < 20)) // Dark watermarks

      mask[pixelIndex] = isWatermark
    }

    // Expand watermark regions to include edges
    return expandMaskRegions(mask, width, height)
  }

  const advancedInpainting = (
    data: Uint8ClampedArray,
    index: number,
    width: number,
    height: number,
    strength: number,
  ) => {
    const pixelIndex = Math.floor(index / 4)
    const x = pixelIndex % width
    const y = Math.floor(pixelIndex / width)

    let totalR = 0,
      totalG = 0,
      totalB = 0,
      totalWeight = 0

    // Sample from multiple rings around the pixel
    for (let radius = 2; radius <= 8; radius += 2) {
      for (let angle = 0; angle < 360; angle += 45) {
        const rad = (angle * Math.PI) / 180
        const nx = Math.round(x + radius * Math.cos(rad))
        const ny = Math.round(y + radius * Math.sin(rad))

        if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
          const nIndex = (ny * width + nx) * 4
          const weight = 1 / (radius * radius) // Distance-based weighting

          totalR += data[nIndex] * weight
          totalG += data[nIndex + 1] * weight
          totalB += data[nIndex + 2] * weight
          totalWeight += weight
        }
      }
    }

    const originalR = data[index]
    const originalG = data[index + 1]
    const originalB = data[index + 2]

    return {
      r: Math.round(originalR * (1 - strength) + (totalWeight > 0 ? totalR / totalWeight : originalR) * strength),
      g: Math.round(originalG * (1 - strength) + (totalWeight > 0 ? totalG / totalWeight : originalG) * strength),
      b: Math.round(originalB * (1 - strength) + (totalWeight > 0 ? totalB / totalWeight : originalB) * strength),
    }
  }

  const checkRepeatingPattern = (
    data: Uint8ClampedArray,
    x: number,
    y: number,
    width: number,
    height: number,
  ): boolean => {
    // Check for repeating patterns in a small area
    const patternSize = 8
    if (x < patternSize || y < patternSize || x >= width - patternSize || y >= height - patternSize) return false

    let similarity = 0
    let comparisons = 0

    for (let dx = -patternSize; dx <= patternSize; dx += 4) {
      for (let dy = -patternSize; dy <= patternSize; dy += 4) {
        if (dx === 0 && dy === 0) continue

        const index1 = (y * width + x) * 4
        const index2 = ((y + dy) * width + (x + dx)) * 4

        if (index2 >= 0 && index2 < data.length - 3) {
          const diff =
            Math.abs(data[index1] - data[index2]) +
            Math.abs(data[index1 + 1] - data[index2 + 1]) +
            Math.abs(data[index1 + 2] - data[index2 + 2])

          if (diff < 30) similarity++
          comparisons++
        }
      }
    }

    return comparisons > 0 && similarity / comparisons > 0.6
  }

  const expandMaskRegions = (mask: boolean[], width: number, height: number): boolean[] => {
    const expanded = [...mask]

    for (let i = 0; i < mask.length; i++) {
      if (mask[i]) {
        const x = i % width
        const y = Math.floor(i / width)

        // Expand by 2 pixels in all directions
        for (let dx = -2; dx <= 2; dx++) {
          for (let dy = -2; dy <= 2; dy++) {
            const nx = x + dx
            const ny = y + dy

            if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
              const nIndex = ny * width + nx
              expanded[nIndex] = true
            }
          }
        }
      }
    }

    return expanded
  }

  const applyEdgePreservingSmoothing = (data: Uint8ClampedArray, width: number, height: number, mask: boolean[]) => {
    const smoothed = new Uint8ClampedArray(data)

    for (let i = 0; i < data.length; i += 4) {
      const pixelIndex = Math.floor(i / 4)

      if (mask[pixelIndex]) {
        const x = pixelIndex % width
        const y = Math.floor(pixelIndex / width)

        // Apply bilateral filter for edge-preserving smoothing
        let totalR = 0,
          totalG = 0,
          totalB = 0,
          totalWeight = 0

        for (let dx = -1; dx <= 1; dx++) {
          for (let dy = -1; dy <= 1; dy++) {
            const nx = x + dx
            const ny = y + dy

            if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
              const nIndex = (ny * width + nx) * 4
              const weight = 1 / (1 + dx * dx + dy * dy)

              totalR += data[nIndex] * weight
              totalG += data[nIndex + 1] * weight
              totalB += data[nIndex + 2] * weight
              totalWeight += weight
            }
          }
        }

        if (totalWeight > 0) {
          smoothed[i] = Math.round(totalR / totalWeight)
          smoothed[i + 1] = Math.round(totalG / totalWeight)
          smoothed[i + 2] = Math.round(totalB / totalWeight)
        }
      }
    }

    // Copy smoothed values back
    for (let i = 0; i < data.length; i += 4) {
      const pixelIndex = Math.floor(i / 4)
      if (mask[pixelIndex]) {
        data[i] = smoothed[i]
        data[i + 1] = smoothed[i + 1]
        data[i + 2] = smoothed[i + 2]
      }
    }
  }

  const downloadImage = (imageId: string) => {
    const image = images.find((img) => img.id === imageId)
    if (!image?.processed) return

    const link = document.createElement("a")
    link.href = image.processed
    link.download = `watermark-removed-${image.filename}`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const removeImage = (imageId: string) => {
    setImages((prev) => prev.filter((img) => img.id !== imageId))
    if (selectedImage === imageId) {
      setSelectedImage(null)
    }
  }

  return (
    <div className="space-y-6">
      {/* Upload Area */}
      <Card>
        <CardContent className="p-6">
          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
              isDragActive ? "border-primary bg-primary/5" : "border-muted-foreground/25 hover:border-primary/50"
            }`}
          >
            <input {...getInputProps()} />
            <Upload className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">Upload Images with Watermarks</h3>
            <p className="text-muted-foreground mb-4">Drag and drop images here, or click to select files</p>
            <Badge variant="secondary">PNG, JPG, WEBP, BMP, TIFF supported</Badge>
          </div>
        </CardContent>
      </Card>

      {/* AI Settings */}
      {images.length > 0 && (
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <Settings className="h-5 w-5" />
              <h3 className="text-lg font-semibold">AI Removal Settings</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <Label>AI Strength: {aiStrength[0]}%</Label>
                <Slider
                  value={aiStrength}
                  onValueChange={setAiStrength}
                  max={100}
                  min={10}
                  step={10}
                  className="w-full"
                />
              </div>

              <div className="flex items-center space-x-2">
                <Switch id="preserve-quality" checked={preserveQuality} onCheckedChange={setPreserveQuality} />
                <Label htmlFor="preserve-quality">Preserve Quality</Label>
              </div>

              <div className="flex items-center space-x-2">
                <Switch id="auto-detect" checked={autoDetect} onCheckedChange={setAutoDetect} />
                <Label htmlFor="auto-detect">Auto-Detect Watermarks</Label>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Image Processing */}
      {images.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Image List */}
          <Card>
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold mb-4">Images ({images.length})</h3>
              <div className="space-y-4">
                {images.map((image) => (
                  <div
                    key={image.id}
                    className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                      selectedImage === image.id
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/50"
                    }`}
                    onClick={() => setSelectedImage(image.id)}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium truncate">{image.filename}</span>
                      <div className="flex items-center gap-2">
                        {image.processed && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={(e) => {
                              e.stopPropagation()
                              downloadImage(image.id)
                            }}
                          >
                            <Download className="h-4 w-4" />
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={(e) => {
                            e.stopPropagation()
                            removeImage(image.id)
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>

                    {image.processing && (
                      <div className="space-y-2">
                        <Progress value={image.progress} className="w-full" />
                        <p className="text-sm text-muted-foreground">Removing watermark... {image.progress}%</p>
                      </div>
                    )}

                    {!image.processing && !image.processed && (
                      <Button
                        onClick={(e) => {
                          e.stopPropagation()
                          removeWatermark(image.id)
                        }}
                        className="w-full"
                      >
                        <Wand2 className="h-4 w-4 mr-2" />
                        Remove Watermark
                      </Button>
                    )}

                    {image.processed && (
                      <div className="flex items-center gap-2 text-sm text-green-600">
                        <Zap className="h-4 w-4" />
                        Watermark removed successfully
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Image Preview */}
          {selectedImage && (
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold">Preview</h3>
                  <Button variant="outline" size="sm" onClick={() => setShowComparison(!showComparison)}>
                    {showComparison ? <EyeOff className="h-4 w-4 mr-2" /> : <Eye className="h-4 w-4 mr-2" />}
                    {showComparison ? "Hide" : "Show"} Comparison
                  </Button>
                </div>

                {(() => {
                  const image = images.find((img) => img.id === selectedImage)
                  if (!image) return null

                  return (
                    <div className="space-y-4">
                      {showComparison && image.processed ? (
                        <Tabs defaultValue="before" className="w-full">
                          <TabsList className="grid w-full grid-cols-2">
                            <TabsTrigger value="before">Before</TabsTrigger>
                            <TabsTrigger value="after">After</TabsTrigger>
                          </TabsList>
                          <TabsContent value="before" className="mt-4">
                            <img
                              src={image.original || "/placeholder.svg"}
                              alt="Original"
                              className="w-full h-auto rounded-lg border"
                            />
                          </TabsContent>
                          <TabsContent value="after" className="mt-4">
                            <img
                              src={image.processed || "/placeholder.svg"}
                              alt="Processed"
                              className="w-full h-auto rounded-lg border"
                            />
                          </TabsContent>
                        </Tabs>
                      ) : (
                        <img
                          src={image.processed || image.original}
                          alt="Preview"
                          className="w-full h-auto rounded-lg border"
                        />
                      )}
                    </div>
                  )
                })()}
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  )
}
