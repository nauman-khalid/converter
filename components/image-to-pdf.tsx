"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { FileDropzone } from "./file-dropzone"
import { ProgressLoader } from "./progress-loader"
import { useFileProcessing } from "@/hooks/use-file-processing"
import { SUPPORTED_IMAGE_TYPES, fileManager } from "@/lib/fileUtils"
import { FileText, Download, RotateCcw, GripVertical } from "lucide-react"
// Import DropResult for better type safety
import { DragDropContext, Droppable, Draggable, type DropResult } from "@hello-pangea/dnd"

export default function ImageToPdf() {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])
  const [pageSize, setPageSize] = useState("a4")
  const [orientation, setOrientation] = useState("portrait")
  const [margin, setMargin] = useState("medium")

  const { isProcessing, progress, status, message, results, imagesToPDF, reset } = useFileProcessing()

  const pageSizes = [
    { value: "a4", label: "A4 (210 × 297 mm)" },
    { value: "a3", label: "A3 (297 × 420 mm)" },
    { value: "letter", label: "Letter (8.5 × 11 in)" },
    { value: "legal", label: "Legal (8.5 × 14 in)" },
  ]

  const orientations = [
    { value: "portrait", label: "Portrait" },
    { value: "landscape", label: "Landscape" },
  ]

  const margins = [
    { value: "none", label: "No Margin" },
    { value: "small", label: "Small (10mm)" },
    { value: "medium", label: "Medium (20mm)" },
    { value: "large", label: "Large (30mm)" },
  ]

  const handleFilesSelect = (files: File[]) => {
    setSelectedFiles(files)
  }

  // Use the imported DropResult type for the 'result' parameter
  const handleDragEnd = (result: DropResult) => {
    if (!result.destination) return

    const items = Array.from(selectedFiles)
    const [reorderedItem] = items.splice(result.source.index, 1)
    items.splice(result.destination.index, 0, reorderedItem)

    setSelectedFiles(items)
  }

  const removeFile = (index: number) => {
    const newFiles = selectedFiles.filter((_, i) => i !== index)
    setSelectedFiles(newFiles)
  }

  const handleConvert = async () => {
    if (selectedFiles.length === 0) return
    // This correctly calls the function from our fixed hook
    await imagesToPDF(selectedFiles)
  }

  const handleDownload = () => {
    if (results.length === 0) return

    const filename = fileManager.generateFilename("images", "converted", ".pdf")
    fileManager.downloadFile(results[0], filename)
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
            <FileText className="h-5 w-5 text-primary" />
            <span>Images to PDF</span>
          </CardTitle>
          <CardDescription>Convert multiple images into a single PDF document</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <FileDropzone
            onFilesSelected={handleFilesSelect}
            acceptedFileTypes={SUPPORTED_IMAGE_TYPES}
            title="Drop image files here"
            description="Select multiple images to combine into PDF"
            maxFiles={20}
          />

          {selectedFiles.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label>Page Order (drag to reorder)</Label>
                <span className="text-sm text-muted-foreground">{selectedFiles.length} images</span>
              </div>

              <DragDropContext onDragEnd={handleDragEnd}>
                <Droppable droppableId="images">
                  {(provided) => (
                    <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-2">
                      {selectedFiles.map((file, index) => (
                        <Draggable key={`${file.name}-${index}`} draggableId={`${file.name}-${index}`} index={index}>
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              className={`flex items-center justify-between p-3 bg-muted/30 rounded-lg border ${
                                snapshot.isDragging ? "shadow-lg" : ""
                              }`}
                            >
                              <div className="flex items-center space-x-3">
                                <div {...provided.dragHandleProps}>
                                  <GripVertical className="h-4 w-4 text-muted-foreground" />
                                </div>
                                <span className="text-sm font-medium">Page {index + 1}</span>
                                <span className="text-sm text-muted-foreground truncate max-w-[200px]">
                                  {file.name}
                                </span>
                              </div>
                              <Button variant="ghost" size="sm" onClick={() => removeFile(index)}>
                                Remove
                              </Button>
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </DragDropContext>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Page Size</Label>
                  <Select value={pageSize} onValueChange={setPageSize}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{pageSizes.map(s => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Orientation</Label>
                  <Select value={orientation} onValueChange={setOrientation}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{orientations.map(o => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Margins</Label>
                  <Select value={margin} onValueChange={setMargin}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{margins.map(m => <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-3">
                <Button onClick={handleConvert} disabled={isProcessing} className="flex-1">
                  {isProcessing ? "Creating PDF..." : `Create PDF from ${selectedFiles.length} images`}
                </Button>
                {results.length > 0 && (
                  <Button onClick={handleDownload} variant="outline" className="flex items-center space-x-2 bg-transparent"><Download className="h-4 w-4" /><span>Download PDF</span></Button>
                )}
                <Button onClick={handleReset} variant="outline" className="flex items-center space-x-2 bg-transparent"><RotateCcw className="h-4 w-4" /><span>Reset</span></Button>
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
