"use client"

import { useState, useCallback } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { FileDropzone } from "./file-dropzone"
import { ProgressLoader } from "./progress-loader"
import { SpreadsheetProcessor, SUPPORTED_SPREADSHEET_TYPES, type SpreadsheetData } from "@/lib/spreadsheetUtils"
import { fileManager } from "@/lib/fileUtils"
import { Download, RotateCcw, Settings, Eye, FileSpreadsheet } from "lucide-react"
import { motion } from "framer-motion"

export default function SpreadsheetConverter() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [outputFormat, setOutputFormat] = useState("csv")
  const [isProcessing, setIsProcessing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [result, setResult] = useState<string | null>(null)
  const [spreadsheetData, setSpreadsheetData] = useState<SpreadsheetData | null>(null)
  const [showPreview, setShowPreview] = useState(false)
  const [showAdvanced, setShowAdvanced] = useState(false)

  // Configuration options
  const [delimiter, setDelimiter] = useState(",")
  const [hasHeaders, setHasHeaders] = useState(true)
  const [includeEmptyRows, setIncludeEmptyRows] = useState(false)
  const [maxRows, setMaxRows] = useState("")
  const [sheetName, setSheetName] = useState("Sheet1")
  const [encoding, setEncoding] = useState<"UTF-8" | "UTF-16" | "ISO-8859-1">("UTF-8")

  const inputFormats = SpreadsheetProcessor.getSupportedInputFormats()
  const outputFormats = SpreadsheetProcessor.getSupportedOutputFormats()

  const handleFileSelect = useCallback(
    async (files: File[]) => {
      if (files.length === 0) return

      const file = files[0]
      setSelectedFile(file)
      setSheetName(file.name.replace(/\.[^/.]+$/, ""))
      setIsProcessing(true)
      setProgress(20)

      try {
        const content = await file.text()
        setProgress(50)

        let data: SpreadsheetData

        // Detect file type and parse accordingly
        if (file.name.endsWith(".csv") || file.type === "text/csv") {
          data = SpreadsheetProcessor.parseCSV(content, {
            delimiter,
            hasHeaders,
            includeEmptyRows,
            maxRows: maxRows ? Number.parseInt(maxRows) : undefined,
            sheetName,
          })
        } else if (file.name.endsWith(".tsv") || file.type === "text/tab-separated-values") {
          data = SpreadsheetProcessor.parseTSV(content, {
            hasHeaders,
            includeEmptyRows,
            maxRows: maxRows ? Number.parseInt(maxRows) : undefined,
            sheetName,
          })
        } else if (file.name.endsWith(".json") || file.type === "application/json") {
          data = SpreadsheetProcessor.parseJSON(content, {
            sheetName,
            maxRows: maxRows ? Number.parseInt(maxRows) : undefined,
          })
        } else {
          // Try to parse as CSV by default
          data = SpreadsheetProcessor.parseCSV(content, {
            delimiter,
            hasHeaders,
            includeEmptyRows,
            maxRows: maxRows ? Number.parseInt(maxRows) : undefined,
            sheetName,
          })
        }

        setSpreadsheetData(data)
        setProgress(100)
      } catch (error) {
        console.error("Error processing file:", error)
      } finally {
        setIsProcessing(false)
      }
    },
    [delimiter, hasHeaders, includeEmptyRows, maxRows, sheetName],
  )

  const handleConvert = async () => {
    if (!spreadsheetData) return

    setIsProcessing(true)
    setProgress(0)
    setResult(null)

    try {
      setProgress(25)

      let output: string

      switch (outputFormat) {
        case "csv":
          output = SpreadsheetProcessor.toCSV(spreadsheetData, {
            delimiter,
            hasHeaders,
          })
          break
        case "tsv":
          output = SpreadsheetProcessor.toTSV(spreadsheetData, {
            hasHeaders,
          })
          break
        case "json":
          output = SpreadsheetProcessor.toJSON(spreadsheetData)
          break
        case "xml":
          output = SpreadsheetProcessor.toXML(spreadsheetData, {
            sheetName,
          })
          break
        case "html":
          output = SpreadsheetProcessor.toHTML(spreadsheetData)
          break
        default:
          throw new Error(`Unsupported output format: ${outputFormat}`)
      }

      setProgress(100)
      setResult(output)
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

    const mimeType =
      outputFormat === "json"
        ? "application/json"
        : outputFormat === "xml"
          ? "application/xml"
          : outputFormat === "html"
            ? "text/html"
            : "text/plain"

    const blob = new Blob([result], { type: mimeType })
    fileManager.downloadFile(blob, filename)
  }

  const handleReset = () => {
    setSelectedFile(null)
    setResult(null)
    setSpreadsheetData(null)
    setProgress(0)
    setIsProcessing(false)
    setShowPreview(false)
  }

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <FileSpreadsheet className="h-5 w-5 text-primary" />
              <span>Spreadsheet Converter</span>
            </CardTitle>
            <CardDescription>
              Convert between CSV, TSV, JSON, XML, and HTML table formats with advanced parsing options
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {!selectedFile && (
              <FileDropzone
                onFilesSelected={handleFileSelect}
                acceptedFileTypes={SUPPORTED_SPREADSHEET_TYPES}
                maxFiles={1}
                multiple={false}
                title="Drop a spreadsheet file here"
                description="Supports CSV, TSV, JSON, and Excel files"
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

                  {spreadsheetData && (
                    <div className="mt-3 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Rows:</span>
                        <span className="ml-2 font-medium">{spreadsheetData.metadata.rowCount}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Columns:</span>
                        <span className="ml-2 font-medium">{spreadsheetData.metadata.columnCount}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Sheet:</span>
                        <span className="ml-2 font-medium">{spreadsheetData.metadata.sheetName}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Headers:</span>
                        <span className="ml-2 font-medium">{hasHeaders ? "Yes" : "No"}</span>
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
                    <Label>Sheet Name</Label>
                    <Input
                      value={sheetName}
                      onChange={(e) => setSheetName(e.target.value)}
                      placeholder="Enter sheet name"
                    />
                  </div>
                </div>

                <div className="flex items-center space-x-4">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowAdvanced(!showAdvanced)}
                    className="flex items-center space-x-2"
                  >
                    <Settings className="h-4 w-4" />
                    <span>Advanced Options</span>
                  </Button>

                  {spreadsheetData && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowPreview(!showPreview)}
                      className="flex items-center space-x-2"
                    >
                      <Eye className="h-4 w-4" />
                      <span>{showPreview ? "Hide" : "Preview"} Data</span>
                    </Button>
                  )}
                </div>

                {showAdvanced && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="space-y-4 p-4 bg-muted rounded-lg"
                  >
                    <h3 className="font-medium">Parsing Options</h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      <div className="flex items-center space-x-2">
                        <Switch id="headers" checked={hasHeaders} onCheckedChange={setHasHeaders} />
                        <Label htmlFor="headers">Has Headers</Label>
                      </div>

                      <div className="flex items-center space-x-2">
                        <Switch id="emptyRows" checked={includeEmptyRows} onCheckedChange={setIncludeEmptyRows} />
                        <Label htmlFor="emptyRows">Include Empty Rows</Label>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label>Delimiter (CSV)</Label>
                        <Select value={delimiter} onValueChange={setDelimiter}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value=",">Comma (,)</SelectItem>
                            <SelectItem value=";">Semicolon (;)</SelectItem>
                            <SelectItem value="|">Pipe (|)</SelectItem>
                            <SelectItem value=" ">Space</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label>Encoding</Label>
                        <Select
                          value={encoding}
                          onValueChange={(value: "UTF-8" | "UTF-16" | "ISO-8859-1") => setEncoding(value)}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="UTF-8">UTF-8</SelectItem>
                            <SelectItem value="UTF-16">UTF-16</SelectItem>
                            <SelectItem value="ISO-8859-1">ISO-8859-1</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label>Max Rows (optional)</Label>
                        <Input
                          value={maxRows}
                          onChange={(e) => setMaxRows(e.target.value)}
                          type="number"
                          placeholder="Unlimited"
                          min="1"
                        />
                      </div>
                    </div>
                  </motion.div>
                )}

                {spreadsheetData && showPreview && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="space-y-2"
                  >
                    <Label>Data Preview (first 10 rows)</Label>
                    <div className="border rounded-lg overflow-auto max-h-96">
                      <table className="w-full text-sm">
                        <thead className="bg-muted">
                          <tr>
                            {spreadsheetData.headers.map((header, index) => (
                              <th key={index} className="px-3 py-2 text-left font-medium">
                                {header}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {spreadsheetData.rows.slice(0, 10).map((row, rowIndex) => (
                            <tr key={rowIndex} className="border-t">
                              {row.map((cell, cellIndex) => (
                                <td key={cellIndex} className="px-3 py-2">
                                  {cell.value?.toString() || ""}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {spreadsheetData.rows.length > 10 && (
                      <p className="text-xs text-muted-foreground">Showing 10 of {spreadsheetData.rows.length} rows</p>
                    )}
                  </motion.div>
                )}

                <div className="flex flex-col sm:flex-row gap-3">
                  <motion.div className="flex-1" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                    <Button onClick={handleConvert} disabled={isProcessing || !spreadsheetData} className="w-full">
                      {isProcessing ? "Converting..." : "Convert Spreadsheet"}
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
        message={progress < 50 ? "Reading spreadsheet..." : "Converting format..."}
        fileName={selectedFile?.name}
      />
    </div>
  )
}
