"use client"

import type React from "react"
import { useState, useRef, useCallback, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { FileDropzone } from "./file-dropzone"
import { ProgressLoader } from "./progress-loader"
import { useFileProcessing } from "@/hooks/use-file-processing"
import { SUPPORTED_IMAGE_TYPES, fileManager } from "@/lib/fileUtils"
import { getSupportedFormats } from "@/lib/imageUtils"
import { Scissors, Download, RotateCcw, Move } from "lucide-react"
import { motion } from "framer-motion"

interface CropArea {
  x: number
  y: number
  width: number
  height: number
}

const ImageCropperComponent = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [imageUrl, setImageUrl] = useState<string>("")
  const [outputFormat, setOutputFormat] = useState("png")
  const [aspectRatio, setAspectRatio] = useState<number | undefined | "custom">(undefined)
  const [cropArea, setCropArea] = useState<CropArea>({ x: 50, y: 50, width: 200, height: 200 })
  const [isDragging, setIsDragging] = useState(false)
  const [isResizing, setIsResizing] = useState(false)
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 })
  const [imageLoaded, setImageLoaded] = useState(false)
  const [imageDimensions, setImageDimensions] = useState({ width: 0, height: 0 })

  const imageRef = useRef<HTMLImageElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  
  const { isProcessing, progress, status, message, results, cropImage, reset } = useFileProcessing()

  const supportedFormats = getSupportedFormats()

  const aspectRatios = [
    { label: "Free", value: undefined },
    { label: "Square (1:1)", value: 1 },
    { label: "Portrait (3:4)", value: 3 / 4 },
    { label: "Landscape (4:3)", value: 4 / 3 },
    { label: "Widescreen (16:9)", value: 16 / 9 },
    { label: "Custom", value: "custom" },
  ]

  const handleImageLoad = useCallback(() => {
    if (imageRef.current) {
      const img = imageRef.current
      setImageDimensions({ width: img.clientWidth, height: img.clientHeight })
      setImageLoaded(true)
      const initialSize = Math.min(img.clientWidth, img.clientHeight) * 0.6
      setCropArea({
        x: (img.clientWidth - initialSize) / 2,
        y: (img.clientHeight - initialSize) / 2,
        width: initialSize,
        height: initialSize,
      })
    }
  }, [])

  const handleFileSelect = (files: File[]) => {
    if (files.length > 0) {
      const file = files[0]
      setSelectedFile(file)
      reset()
      const url = URL.createObjectURL(file)
      setImageUrl(url)
      setImageLoaded(false)
    }
  }

  const handleMouseDown = useCallback((e: React.MouseEvent, type: "drag" | "resize") => {
    e.preventDefault()
    e.stopPropagation()
    const rect = containerRef.current?.getBoundingClientRect()
    if (!rect) return
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    if (type === "drag") {
      setDragStart({ x: x - cropArea.x, y: y - cropArea.y })
      setIsDragging(true)
    } else {
      setDragStart({ x, y })
      setIsResizing(true)
    }
  }, [cropArea])
  
  useEffect(() => {
    const handleGlobalMouseMove = (e: MouseEvent) => {
      if (!isDragging && !isResizing) return
      if (!containerRef.current || !imageLoaded) return
      const rect = containerRef.current.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top

      if (isDragging) {
        const newX = Math.max(0, Math.min(x - dragStart.x, imageDimensions.width - cropArea.width))
        const newY = Math.max(0, Math.min(y - dragStart.y, imageDimensions.height - cropArea.height))
        setCropArea((prev) => ({ ...prev, x: newX, y: newY }))
      } else if (isResizing) {
        let newWidth = Math.max(50, Math.min(x - cropArea.x, imageDimensions.width - cropArea.x))
        let newHeight = Math.max(50, Math.min(y - cropArea.y, imageDimensions.height - cropArea.y))
        if (aspectRatio && typeof aspectRatio === "number") {
          newHeight = newWidth / aspectRatio
          if (cropArea.y + newHeight > imageDimensions.height) {
            newHeight = imageDimensions.height - cropArea.y
            newWidth = newHeight * aspectRatio
          }
        }
        setCropArea((prev) => ({ ...prev, width: newWidth, height: newHeight }))
      }
    }
    const handleGlobalMouseUp = () => {
      setIsDragging(false)
      setIsResizing(false)
    }
    document.addEventListener("mousemove", handleGlobalMouseMove)
    document.addEventListener("mouseup", handleGlobalMouseUp)
    return () => {
      document.removeEventListener("mousemove", handleGlobalMouseMove)
      document.removeEventListener("mouseup", handleGlobalMouseUp)
    }
  }, [isDragging, isResizing, dragStart, cropArea, aspectRatio, imageLoaded, imageDimensions])

  const handleCrop = async () => {
    if (!selectedFile || !imageRef.current || !imageLoaded) return
    
    const img = imageRef.current
    const scaleX = img.naturalWidth / img.clientWidth
    const scaleY = img.naturalHeight / img.clientHeight

    const actualCrop = {
        x: cropArea.x * scaleX,
        y: cropArea.y * scaleY,
        width: cropArea.width * scaleX,
        height: cropArea.height * scaleY,
    };
    
    await cropImage(selectedFile, actualCrop, outputFormat)
  };

  const handleDownload = () => {
    if (results.length === 0 || !selectedFile) return
    const filename = fileManager.generateFilename(
      selectedFile.name, "cropped", supportedFormats.find((f) => f.value === outputFormat)?.extension,
    )
    fileManager.downloadFile(results[0], filename)
  }

  const handleReset = () => {
    setSelectedFile(null)
    setImageUrl("")
    setCropArea({ x: 50, y: 50, width: 200, height: 200 })
    setImageLoaded(false)
    reset()
    if (imageUrl) URL.revokeObjectURL(imageUrl)
  }

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Scissors className="h-5 w-5 text-primary" />
              <span>Image Cropper</span>
            </CardTitle>
            <CardDescription>Crop images with precision using our advanced cropping tool</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {!selectedFile && (
              <FileDropzone
                onFilesSelected={handleFileSelect}
                acceptedFileTypes={SUPPORTED_IMAGE_TYPES}
                maxFiles={1}
                multiple={false}
                title="Drop an image file here"
                description="Select one image to crop"
              />
            )}

            {selectedFile && imageUrl && (
              <div className="space-y-4">
                <div className="border rounded-lg overflow-hidden bg-gray-50 dark:bg-gray-900 p-4 flex justify-center items-center">
                  <div ref={containerRef} className="relative inline-block max-w-full select-none">
                    <img ref={imageRef} src={imageUrl} alt="Crop preview" className="max-w-full h-auto max-h-96 block" draggable={false} onLoad={handleImageLoad} />
                    {imageLoaded && (
                      <div className="absolute border-2 border-primary cursor-move shadow-lg" style={{ left: cropArea.x, top: cropArea.y, width: cropArea.width, height: cropArea.height, boxShadow: `0 0 0 9999px rgba(0, 0, 0, 0.4)`}} onMouseDown={(e) => handleMouseDown(e, "drag")}>
                        <div className="absolute inset-0 pointer-events-none grid grid-cols-3 grid-rows-3">
                          {Array.from({ length: 9 }).map((_, i) => (<div key={i} className="border border-white/30" />))}
                        </div>
                        <div className="absolute -bottom-2 -right-2 w-5 h-5 bg-primary border-2 border-white cursor-se-resize rounded-full shadow-lg" onMouseDown={(e) => handleMouseDown(e, "resize")} />
                      </div>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Aspect Ratio</Label>
                    <Select value={aspectRatio?.toString() || "undefined"} onValueChange={(value) => setAspectRatio(value === "undefined" ? undefined : value === "custom" ? "custom" : Number.parseFloat(value))}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>{aspectRatios.map((ratio) => (<SelectItem key={ratio.label} value={ratio.value?.toString() || "undefined"}>{ratio.label}</SelectItem>))}</SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Output Format</Label>
                    <Select value={outputFormat} onValueChange={setOutputFormat}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>{supportedFormats.map((format) => (<SelectItem key={format.value} value={format.value}>{format.label}</SelectItem>))}</SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <Button onClick={handleCrop} disabled={isProcessing || !imageLoaded} className="w-full">
                    {isProcessing ? "Cropping..." : "Crop Image"}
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
      </motion.div>
      <ProgressLoader isVisible={isProcessing} progress={progress} status={status} message={message} fileName={selectedFile?.name} />
    </div>
  )
}

export { ImageCropperComponent as ImageCropper }
export default ImageCropperComponent
