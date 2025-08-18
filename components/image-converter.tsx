"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { FileDropzone } from "./file-dropzone"
import { ProgressLoader } from "./progress-loader"
import { useFileProcessing } from "@/hooks/use-file-processing"
import { getSupportedFormats, type ImageConversionOptions } from "@/lib/imageUtils"
import { SUPPORTED_IMAGE_TYPES, fileManager } from "@/lib/fileUtils"
import { Download, Settings } from "lucide-react"

export default function ImageConverter() {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])
  const [outputFormat, setOutputFormat] = useState<string>("png")
  const [quality, setQuality] = useState([90])

  // The hook now correctly handles the processing logic
  const { isProcessing, progress, status, message, results, convertImages, reset } = useFileProcessing()

  const supportedFormats = getSupportedFormats()

  const handleConvert = async () => {
    if (selectedFiles.length === 0) return

    const options: ImageConversionOptions = {
      format: outputFormat as any,
      quality: quality[0] / 100,
    }

    // Call the function directly from the hook
    await convertImages(selectedFiles, options)
  }

  const handleDownload = () => {
    if (results.length === 0) return

    if (results.length === 1) {
      const filename = fileManager.generateFilename(
        selectedFiles[0].name,
        "converted",
        supportedFormats.find((f) => f.value === outputFormat)?.extension,
      )
      fileManager.downloadFile(results[0], filename)
    } else {
      const filesWithNames = results.map((blob, index) => ({
        name: fileManager.generateFilename(
          selectedFiles[index].name,
          "converted",
          supportedFormats.find((f) => f.value === outputFormat)?.extension,
        ),
        blob,
      }))

      fileManager.createZip(filesWithNames).then((zipBlob) => {
        fileManager.downloadFile(zipBlob, `converted_images_${Date.now()}.zip`)
      })
    }
  }

  const handleReset = () => {
    setSelectedFiles([])
    reset()
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Settings className="h-5 w-5 text-primary" />
            <span>Image Format Converter</span>
          </CardTitle>
          <CardDescription>Convert images between different formats with quality control</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <FileDropzone
            onFilesSelected={setSelectedFiles}
            acceptedFileTypes={SUPPORTED_IMAGE_TYPES}
            title="Drop image files here"
            description="Supports JPG, PNG, WebP, BMP, TIFF, GIF"
          />

          {selectedFiles.length > 0 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="output-format">Output Format</Label>
                  <Select value={outputFormat} onValueChange={setOutputFormat}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select format" />
                    </SelectTrigger>
                    <SelectContent>
                      {supportedFormats.map((format) => (
                        <SelectItem key={format.value} value={format.value}>
                          {format.label} ({format.extension})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Quality: {quality[0]}%</Label>
                  <Slider
                    value={quality}
                    onValueChange={setQuality}
                    max={100}
                    min={10}
                    step={5}
                    className="w-full"
                    disabled={outputFormat === "png" || outputFormat === "bmp"}
                  />
                  <p className="text-xs text-muted-foreground">
                    {outputFormat === "png" || outputFormat === "bmp"
                      ? "Quality setting not applicable for lossless formats"
                      : "Higher quality = larger file size"}
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <Button onClick={handleConvert} disabled={isProcessing} className="flex-1">
                  {isProcessing ? "Converting..." : `Convert ${selectedFiles.length} file(s)`}
                </Button>

                {results.length > 0 && (
                  <Button
                    onClick={handleDownload}
                    variant="outline"
                    className="flex items-center space-x-2 bg-transparent"
                  >
                    <Download className="h-4 w-4" />
                    <span>Download</span>
                  </Button>
                )}

                <Button onClick={handleReset} variant="outline">
                  Reset
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <ProgressLoader
        isVisible={isProcessing}
        progress={progress}
        status={status}
        message={message}
        fileName={selectedFiles[0]?.name}
      />
    </div>
  )
}
