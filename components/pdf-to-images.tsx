"use client"

import { useState, useMemo } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { Checkbox } from "@/components/ui/checkbox"
import { FileDropzone } from "./file-dropzone"
import { ProgressLoader } from "./progress-loader"
import { useFileProcessing } from "@/hooks/use-file-processing"
import { SUPPORTED_PDF_TYPES, fileManager } from "@/lib/fileUtils"
// We need to import the PDFProcessor class to get PDF info, but we will create it client-side
import { PDFProcessor, type PDFToImageOptions } from "@/lib/pdfUtils"
import { FileImage, Download, RotateCcw } from "lucide-react"

export default function PdfToImages() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [pdfInfo, setPdfInfo] = useState<{ numPages: number; title?: string } | null>(null)
  const [selectedPages, setSelectedPages] = useState<number[]>([])
  const [selectAll, setSelectAll] = useState(true)
  const [outputFormat, setOutputFormat] = useState<"png" | "jpeg">("png")
  const [quality, setQuality] = useState([90])
  const [scale, setScale] = useState([2.0])

  // This is the key fix for getting PDF info without crashing the build
  const pdfProcessor = useMemo(() => new PDFProcessor(), []);

  const { isProcessing, progress, status, message, results, convertPDFToImages, reset } = useFileProcessing()

  const handleFileSelect = async (files: File[]) => {
    if (files.length > 0) {
      const file = files[0]
      setSelectedFile(file)
      try {
        // Use our client-side instance to get info
        const info = await pdfProcessor.getPDFInfo(file)
        setPdfInfo(info)
        const allPages = Array.from({ length: info.numPages }, (_, i) => i + 1)
        setSelectedPages(allPages)
        setSelectAll(true)
      } catch (error) {
        console.error("Failed to get PDF info:", error)
      }
    }
  }

  const handlePageSelection = (pageNum: number, checked: boolean) => {
    let newSelectedPages: number[];
    if (checked) {
      newSelectedPages = [...selectedPages, pageNum].sort((a, b) => a - b)
    } else {
      newSelectedPages = selectedPages.filter((p) => p !== pageNum)
    }
    setSelectedPages(newSelectedPages)
    setSelectAll(pdfInfo ? newSelectedPages.length === pdfInfo.numPages : false)
  }

  const handleSelectAll = (checked: boolean) => {
    if (checked && pdfInfo) {
      setSelectedPages(Array.from({ length: pdfInfo.numPages }, (_, i) => i + 1))
    } else {
      setSelectedPages([])
    }
    setSelectAll(checked)
  }

  const handleConvert = async () => {
    if (!selectedFile || selectedPages.length === 0) return

    const options: PDFToImageOptions = {
      format: outputFormat,
      quality: quality[0] / 100,
      scale: scale[0],
      pageNumbers: selectedPages,
    }
    await convertPDFToImages(selectedFile, options)
  }

  const handleDownload = () => {
    if (results.length === 0 || !selectedFile) return

    if (results.length === 1) {
      const filename = fileManager.generateFilename(selectedFile.name, `page_${selectedPages[0]}`, `.${outputFormat}`)
      fileManager.downloadFile(results[0], filename)
    } else {
      const filesWithNames = results.map((blob, index) => ({
        name: fileManager.generateFilename(selectedFile.name, `page_${selectedPages[index]}`, `.${outputFormat}`),
        blob,
      }))
      fileManager.createZip(filesWithNames).then((zipBlob) => {
        fileManager.downloadFile(zipBlob, `${selectedFile.name.replace(".pdf", "")}_images.zip`)
      })
    }
  }

  const handleReset = () => {
    setSelectedFile(null)
    setPdfInfo(null)
    setSelectedPages([])
    setSelectAll(true)
    reset()
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2"><FileImage className="h-5 w-5 text-primary" /><span>PDF to Images</span></CardTitle>
          <CardDescription>Extract pages from PDF files as high-quality images</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {!selectedFile && <FileDropzone onFilesSelected={handleFileSelect} acceptedFileTypes={SUPPORTED_PDF_TYPES} maxFiles={1} multiple={false} title="Drop a PDF file here" description="Select one PDF to extract images from"/>}
          {selectedFile && pdfInfo && (
            <div className="space-y-6">
              <div className="p-4 bg-muted/30 rounded-lg">
                  <h4 className="font-medium text-foreground mb-2">PDF Information</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div><span className="text-muted-foreground">File:</span><span className="ml-2 font-medium">{selectedFile.name}</span></div>
                      <div><span className="text-muted-foreground">Pages:</span><span className="ml-2 font-medium">{pdfInfo.numPages}</span></div>
                      <div><span className="text-muted-foreground">Size:</span><span className="ml-2 font-medium">{fileManager.formatFileSize(selectedFile.size)}</span></div>
                      {pdfInfo.title && <div><span className="text-muted-foreground">Title:</span><span className="ml-2 font-medium">{pdfInfo.title}</span></div>}
                  </div>
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label>Select Pages to Convert</Label>
                  <div className="flex items-center space-x-2"><Checkbox id="select-all" checked={selectAll} onCheckedChange={(checked) => handleSelectAll(Boolean(checked))} /><Label htmlFor="select-all" className="text-sm">Select All</Label></div>
                </div>
                <div className="grid grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2">
                  {Array.from({ length: pdfInfo.numPages }, (_, i) => i + 1).map((pageNum) => (
                    <div key={pageNum} className="flex items-center space-x-2"><Checkbox id={`page-${pageNum}`} checked={selectedPages.includes(pageNum)} onCheckedChange={(checked) => handlePageSelection(pageNum, Boolean(checked))} /><Label htmlFor={`page-${pageNum}`} className="text-sm">{pageNum}</Label></div>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2"><Label>Output Format</Label><Select value={outputFormat} onValueChange={(v: "png" | "jpeg") => setOutputFormat(v)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="png">PNG</SelectItem><SelectItem value="jpeg">JPEG</SelectItem></SelectContent></Select></div>
                <div className="space-y-2"><Label>Quality: {quality[0]}%</Label><Slider value={quality} onValueChange={setQuality} max={100} min={50} step={5} disabled={outputFormat === "png"}/></div>
                <div className="space-y-2"><Label>Resolution Scale: {scale[0]}x</Label><Slider value={scale} onValueChange={setScale} max={4} min={1} step={0.5} /></div>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <Button onClick={handleConvert} disabled={isProcessing || selectedPages.length === 0} className="flex-1">{isProcessing ? "Converting..." : `Convert ${selectedPages.length} page(s)`}</Button>
                {results.length > 0 && <Button onClick={handleDownload} variant="outline" className="flex items-center space-x-2 bg-transparent"><Download className="h-4 w-4" /><span>Download {results.length > 1 ? "ZIP" : "Image"}</span></Button>}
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

export { PdfToImages as PDFToImages }
