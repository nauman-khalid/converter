"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { FileDropzone } from "./file-dropzone"
import { ProgressLoader } from "./progress-loader"
import { useFileProcessing } from "@/hooks/use-file-processing"
import { SUPPORTED_PDF_TYPES, fileManager } from "@/lib/fileUtils"
// We need to import the PDFProcessor class to get PDF info, but we will create it client-side
import { PDFProcessor } from "@/lib/pdfUtils"
import { Layers, Download, RotateCcw, GripVertical, X, FileText } from "lucide-react"
import { DragDropContext, Droppable, Draggable, type DropResult } from "@hello-pangea/dnd"
import { useMemo } from "react"


interface PDFFileInfo {
  file: File
  numPages: number
  title?: string
  size: string
}

export default function PdfMerger() {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])
  const [pdfInfos, setPdfInfos] = useState<PDFFileInfo[]>([])
  const [outputFilename, setOutputFilename] = useState("merged_document.pdf")
  const [isLoadingInfo, setIsLoadingInfo] = useState(false)

  // This is the key fix for getting PDF info without crashing the build
  const pdfProcessor = useMemo(() => new PDFProcessor(), []);

  const { isProcessing, progress, status, message, results, mergePDFs, reset } = useFileProcessing()

  const handleFilesSelect = async (files: File[]) => {
    setSelectedFiles(files)
    setIsLoadingInfo(true)

    try {
      const infos: PDFFileInfo[] = []
      for (const file of files) {
        try {
          // Use our client-side instance to get info
          const info = await pdfProcessor.getPDFInfo(file)
          infos.push({
            file,
            numPages: info.numPages,
            title: info.title,
            size: fileManager.formatFileSize(file.size),
          })
        } catch (error) {
          console.error(`Failed to get info for ${file.name}:`, error)
          infos.push({ file, numPages: 0, title: "Error loading PDF", size: fileManager.formatFileSize(file.size) })
        }
      }
      setPdfInfos(infos)
    } catch (error) {
      console.error("Failed to load PDF information:", error)
    } finally {
      setIsLoadingInfo(false)
    }
  }

  const handleDragEnd = (result: DropResult) => {
    if (!result.destination) return

    const newFiles = Array.from(selectedFiles)
    const newInfos = Array.from(pdfInfos)
    const [reorderedFile] = newFiles.splice(result.source.index, 1)
    const [reorderedInfo] = newInfos.splice(result.source.index, 1)
    newFiles.splice(result.destination.index, 0, reorderedFile)
    newInfos.splice(result.destination.index, 0, reorderedInfo)
    setSelectedFiles(newFiles)
    setPdfInfos(newInfos)
  }

  const removeFile = (index: number) => {
    const newFiles = selectedFiles.filter((_, i) => i !== index)
    const newInfos = pdfInfos.filter((_, i) => i !== index)
    setSelectedFiles(newFiles)
    setPdfInfos(newInfos)
  }

  const handleMerge = async () => {
    if (selectedFiles.length < 2) return
    await mergePDFs(selectedFiles)
  }

  const handleDownload = () => {
    if (results.length === 0) return
    fileManager.downloadFile(results[0], outputFilename)
  }

  const handleReset = () => {
    setSelectedFiles([])
    setPdfInfos([])
    setOutputFilename("merged_document.pdf")
    reset()
  }

  const totalPages = pdfInfos.reduce((sum, info) => sum + info.numPages, 0)
  const totalSize = selectedFiles.reduce((sum, file) => sum + file.size, 0)

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2"><Layers className="h-5 w-5 text-primary" /><span>PDF Merger</span></CardTitle>
          <CardDescription>Combine multiple PDF files into a single document</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <FileDropzone onFilesSelected={handleFilesSelect} acceptedFileTypes={SUPPORTED_PDF_TYPES} title="Drop PDF files here" description="Select multiple PDFs to merge" maxFiles={10}/>
          {isLoadingInfo && <div className="text-center p-4">Loading PDF information...</div>}
          {selectedFiles.length > 0 && !isLoadingInfo && (
            <div className="space-y-4">
              <div className="p-4 bg-muted/30 rounded-lg">
                  <h4 className="font-medium text-foreground mb-2">Merge Summary</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                      <div><span className="text-muted-foreground">Files:</span><span className="ml-2 font-medium">{selectedFiles.length}</span></div>
                      <div><span className="text-muted-foreground">Total Pages:</span><span className="ml-2 font-medium">{totalPages}</span></div>
                      <div><span className="text-muted-foreground">Total Size:</span><span className="ml-2 font-medium">{fileManager.formatFileSize(totalSize)}</span></div>
                  </div>
              </div>
              <div className="space-y-3">
                <Label>Document Order (drag to reorder)</Label>
                <DragDropContext onDragEnd={handleDragEnd}>
                  <Droppable droppableId="pdfs">
                    {(provided) => (
                      <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-2">
                        {pdfInfos.map((pdfInfo, index) => (
                          <Draggable key={`${pdfInfo.file.name}-${index}`} draggableId={`${pdfInfo.file.name}-${index}`} index={index}>
                            {(provided, snapshot) => (
                              <div ref={provided.innerRef} {...provided.draggableProps} className={`flex items-center justify-between p-4 bg-muted/30 rounded-lg border ${snapshot.isDragging ? "shadow-lg" : ""}`}>
                                <div className="flex items-center space-x-3 flex-1">
                                  <div {...provided.dragHandleProps}><GripVertical className="h-4 w-4 text-muted-foreground" /></div>
                                  <FileText className="h-5 w-5 text-primary" />
                                  <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium truncate">{pdfInfo.title || pdfInfo.file.name}</p>
                                    <p className="text-xs text-muted-foreground">{pdfInfo.numPages} pages • {pdfInfo.size}</p>
                                  </div>
                                </div>
                                <Button variant="ghost" size="sm" onClick={() => removeFile(index)}><X className="h-4 w-4" /></Button>
                              </div>
                            )}
                          </Draggable>
                        ))}
                        {provided.placeholder}
                      </div>
                    )}
                  </Droppable>
                </DragDropContext>
              </div>
              <div className="space-y-2">
                <Label htmlFor="output-filename">Output Filename</Label>
                <Input id="output-filename" value={outputFilename} onChange={(e) => setOutputFilename(e.target.value)} placeholder="merged_document.pdf" />
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <Button onClick={handleMerge} disabled={isProcessing || selectedFiles.length < 2} className="flex-1">{isProcessing ? "Merging..." : `Merge ${selectedFiles.length} PDFs`}</Button>
                {results.length > 0 && <Button onClick={handleDownload} variant="outline" className="flex items-center space-x-2 bg-transparent"><Download className="h-4 w-4" /><span>Download Merged PDF</span></Button>}
                <Button onClick={handleReset} variant="outline" className="flex items-center space-x-2 bg-transparent"><RotateCcw className="h-4 w-4" /><span>Reset</span></Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
      <ProgressLoader isVisible={isProcessing} progress={progress} status={status} message={message} fileName={selectedFiles[0]?.name} />
    </div>
  )
}

export { PdfMerger as PDFMerger }
