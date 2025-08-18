"use client"

import { useState, useCallback } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { FileDropzone } from "./file-dropzone"
import { ProgressLoader } from "./progress-loader"
import { DocumentProcessor, SUPPORTED_DOCUMENT_TYPES } from "@/lib/documentUtils"
import { fileManager } from "@/lib/fileUtils"
import { FileText, Download, RotateCcw, Settings } from "lucide-react"
import { motion } from "framer-motion"

export default function DocumentConverter() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [outputFormat, setOutputFormat] = useState("pdf")
  const [isProcessing, setIsProcessing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [result, setResult] = useState<Blob | null>(null)
  const [previewText, setPreviewText] = useState("")
  const [documentTitle, setDocumentTitle] = useState("")
  const [fontSize, setFontSize] = useState("12")
  const [showAdvanced, setShowAdvanced] = useState(false)

  const inputFormats = DocumentProcessor.getSupportedInputFormats()
  const outputFormats = DocumentProcessor.getSupportedOutputFormats()

  const handleFileSelect = useCallback(async (files: File[]) => {
    if (files.length === 0) return

    const file = files[0]
    setSelectedFile(file)
    setDocumentTitle(file.name.replace(/\.[^/.]+$/, ""))
    setIsProcessing(true)
    setProgress(20)

    try {
      let text = ""
      const fileType = file.type

      if (fileType === "application/pdf") {
        text = await DocumentProcessor.pdfToText(file)
      } else if (fileType === "text/plain") {
        text = await file.text()
      } else if (fileType === "text/html") {
        const html = await file.text()
        text = DocumentProcessor.htmlToText(html)
      } else if (fileType.includes("wordprocessingml")) {
        text = await DocumentProcessor.docxToText(file)
      } else {
        text = await file.text()
      }

      setPreviewText(text.substring(0, 500) + (text.length > 500 ? "..." : ""))
      setProgress(100)
    } catch (error) {
      console.error("Error processing file:", error)
      setPreviewText("Error: Unable to process this file format.")
    } finally {
      setIsProcessing(false)
    }
  }, [])

  const handleConvert = async () => {
    if (!selectedFile) return

    setIsProcessing(true)
    setProgress(0)
    setResult(null)

    try {
      setProgress(25)

      // Extract text from source file
      let sourceText = ""
      const fileType = selectedFile.type

      if (fileType === "application/pdf") {
        sourceText = await DocumentProcessor.pdfToText(selectedFile)
      } else if (fileType === "text/plain") {
        sourceText = await selectedFile.text()
      } else if (fileType === "text/html") {
        const html = await selectedFile.text()
        sourceText = DocumentProcessor.htmlToText(html)
      } else if (fileType.includes("wordprocessingml")) {
        sourceText = await DocumentProcessor.docxToText(selectedFile)
      } else {
        sourceText = await selectedFile.text()
      }

      setProgress(50)

      // Convert to target format
      let resultBlob: Blob
      const title = documentTitle || selectedFile.name.replace(/\.[^/.]+$/, "")

      switch (outputFormat) {
        case "pdf":
          resultBlob = await DocumentProcessor.textToPdf(sourceText, title, {
            fontSize: Number.parseInt(fontSize),
            pageSize: "A4",
          })
          break
        case "txt":
          resultBlob = new Blob([sourceText], { type: "text/plain" })
          break
        case "html":
          const html = DocumentProcessor.textToHtml(sourceText, title)
          resultBlob = new Blob([html], { type: "text/html" })
          break
        case "py":
          const python = DocumentProcessor.textToPython(sourceText, title)
          resultBlob = new Blob([python], { type: "text/x-python" })
          break
        case "md":
          const markdown = DocumentProcessor.textToMarkdown(sourceText, title)
          resultBlob = new Blob([markdown], { type: "text/markdown" })
          break
        case "json":
          const json = DocumentProcessor.textToJson(sourceText)
          resultBlob = new Blob([json], { type: "application/json" })
          break
        case "csv":
          const csv = DocumentProcessor.textToCsv(sourceText)
          resultBlob = new Blob([csv], { type: "text/csv" })
          break
        default:
          throw new Error(`Unsupported output format: ${outputFormat}`)
      }

      setProgress(100)
      setResult(resultBlob)
    } catch (error) {
      console.error("Conversion error:", error)
    } finally {
      setIsProcessing(false)
    }
  }

  const handleDownload = () => {
    if (!result || !selectedFile) return

    const outputExt = outputFormats.find((f) => f.value === outputFormat)?.extension || outputFormat
    const filename = fileManager.generateFilename(selectedFile.name, "converted", outputExt)
    fileManager.downloadFile(result, filename)
  }

  const handleReset = () => {
    setSelectedFile(null)
    setResult(null)
    setPreviewText("")
    setDocumentTitle("")
    setProgress(0)
    setIsProcessing(false)
  }

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <FileText className="h-5 w-5 text-primary" />
              <span>Document Converter</span>
            </CardTitle>
            <CardDescription>
              Convert documents between PDF, DOCX, TXT, HTML, Python, Markdown, and more
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {!selectedFile && (
              <FileDropzone
                onFilesSelected={handleFileSelect}
                acceptedFileTypes={SUPPORTED_DOCUMENT_TYPES}
                maxFiles={1}
                multiple={false}
                title="Drop a document file here"
                description="Supports PDF, DOCX, TXT, HTML, and RTF files"
              />
            )}

            {selectedFile && (
              <div className="space-y-4">
                <div className="p-4 bg-muted rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-medium">Selected File</h3>
                    <span className="text-sm text-muted-foreground">{(selectedFile.size / 1024).toFixed(1)} KB</span>
                  </div>
                  <p className="text-sm font-mono">{selectedFile.name}</p>

                  {previewText && (
                    <div className="mt-3">
                      <Label className="text-xs text-muted-foreground">Preview</Label>
                      <div className="mt-1 p-2 bg-background rounded text-xs font-mono max-h-32 overflow-y-auto">
                        {previewText}
                      </div>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Output Format</Label>
                    <Select value={outputFormat} onValueChange={setOutputFormat}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {outputFormats.map((format) => (
                          <SelectItem key={format.value} value={format.value}>
                            {format.label} (.{format.extension})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Document Title</Label>
                    <Input
                      value={documentTitle}
                      onChange={(e) => setDocumentTitle(e.target.value)}
                      placeholder="Enter document title"
                    />
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowAdvanced(!showAdvanced)}
                    className="flex items-center space-x-2"
                  >
                    <Settings className="h-4 w-4" />
                    <span>Advanced Options</span>
                  </Button>
                </div>

                {showAdvanced && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="space-y-4 p-4 bg-muted rounded-lg"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Font Size (PDF output)</Label>
                        <Select value={fontSize} onValueChange={setFontSize}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="10">10pt</SelectItem>
                            <SelectItem value="12">12pt</SelectItem>
                            <SelectItem value="14">14pt</SelectItem>
                            <SelectItem value="16">16pt</SelectItem>
                            <SelectItem value="18">18pt</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </motion.div>
                )}

                <div className="flex flex-col sm:flex-row gap-3">
                  <motion.div className="flex-1" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                    <Button onClick={handleConvert} disabled={isProcessing} className="w-full">
                      {isProcessing ? "Converting..." : "Convert Document"}
                    </Button>
                  </motion.div>

                  {result && (
                    <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                      <Button
                        onClick={handleDownload}
                        variant="outline"
                        className="flex items-center space-x-2 bg-transparent"
                      >
                        <Download className="h-4 w-4" />
                        <span>Download</span>
                      </Button>
                    </motion.div>
                  )}

                  <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                    <Button
                      onClick={handleReset}
                      variant="outline"
                      className="flex items-center space-x-2 bg-transparent"
                    >
                      <RotateCcw className="h-4 w-4" />
                      <span>Reset</span>
                    </Button>
                  </motion.div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      <ProgressLoader
        isVisible={isProcessing}
        progress={progress}
        status={progress === 100 ? "completed" : "processing"}
        message={progress < 50 ? "Reading document..." : "Converting format..."}
        fileName={selectedFile?.name}
      />
    </div>
  )
}
