"use client"

import { useState, useCallback } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { FileDropzone } from "./file-dropzone"
import { ProgressLoader } from "./progress-loader"
import { TextProcessor, SUPPORTED_TEXT_TYPES } from "@/lib/textUtils"
import { fileManager } from "@/lib/fileUtils"
import { Type, Download, RotateCcw, Settings, Copy, Eye } from "lucide-react"
import { motion } from "framer-motion"

export default function TextConverter() {
  const [inputText, setInputText] = useState("")
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [outputFormat, setOutputFormat] = useState("js")
  const [outputText, setOutputText] = useState("")
  const [isProcessing, setIsProcessing] = useState(false)
  const [documentTitle, setDocumentTitle] = useState("MyDocument")
  const [className, setClassName] = useState("TextProcessor")
  const [tableName, setTableName] = useState("text_data")
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [showPreview, setShowPreview] = useState(false)

  // Advanced options
  const [addTimestamp, setAddTimestamp] = useState(true)
  const [addLineNumbers, setAddLineNumbers] = useState(false)
  const [indentSize, setIndentSize] = useState("4")
  const [lineEndings, setLineEndings] = useState<"LF" | "CRLF" | "CR">("LF")
  const [wrapLines, setWrapLines] = useState(false)
  const [maxLineLength, setMaxLineLength] = useState("80")

  const supportedFormats = TextProcessor.getSupportedFormats()

  const handleFileSelect = useCallback(async (files: File[]) => {
    if (files.length === 0) return

    const file = files[0]
    setSelectedFile(file)
    setDocumentTitle(file.name.replace(/\.[^/.]+$/, ""))

    try {
      const text = await file.text()
      setInputText(text)
    } catch (error) {
      console.error("Error reading file:", error)
    }
  }, [])

  const handleConvert = async () => {
    if (!inputText.trim()) return

    setIsProcessing(true)
    setOutputText("")

    try {
      await new Promise((resolve) => setTimeout(resolve, 500)) // Simulate processing

      const options = {
        addTimestamp,
        addLineNumbers,
        indentSize: Number.parseInt(indentSize),
        lineEndings,
        wrapLines,
        maxLineLength: Number.parseInt(maxLineLength),
      }

      let result = ""

      switch (outputFormat) {
        case "js":
          result = TextProcessor.textToJavaScript(inputText, options)
          break
        case "py":
          result = TextProcessor.textToPython(inputText, options)
          break
        case "java":
          result = TextProcessor.textToJava(inputText, className, options)
          break
        case "sql":
          result = TextProcessor.textToSQL(inputText, tableName, options)
          break
        case "html":
          result = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${documentTitle}</title>
</head>
<body>
    <h1>${documentTitle}</h1>
    <pre>${inputText.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</pre>
</body>
</html>`
          break
        case "xml":
          result = TextProcessor.textToXML(inputText, "document", options)
          break
        case "json":
          result = JSON.stringify(
            {
              title: documentTitle,
              content: inputText,
              lines: inputText.split("\n"),
              metadata: {
                lineCount: inputText.split("\n").length,
                characterCount: inputText.length,
                wordCount: inputText.split(/\s+/).length,
                createdAt: new Date().toISOString(),
              },
            },
            null,
            2,
          )
          break
        case "yaml":
          result = TextProcessor.textToYAML(inputText, options)
          break
        case "md":
          result = TextProcessor.textToMarkdown(inputText, documentTitle, options)
          break
        case "tex":
          result = TextProcessor.textToLaTeX(inputText, documentTitle, options)
          break
        case "csv":
          result =
            "Line Number,Content\n" +
            inputText
              .split("\n")
              .map((line, index) => `${index + 1},"${line.replace(/"/g, '""')}"`)
              .join("\n")
          break
        case "txt":
          result = TextProcessor.formatText(inputText, options)
          break
        default:
          result = inputText
      }

      setOutputText(result)
    } catch (error) {
      console.error("Conversion error:", error)
    } finally {
      setIsProcessing(false)
    }
  }

  const handleDownload = () => {
    if (!outputText) return

    const format = supportedFormats.find((f) => f.value === outputFormat)
    const extension = format?.extension || "txt"
    const filename = `${documentTitle}.${extension}`

    const blob = new Blob([outputText], { type: "text/plain" })
    fileManager.downloadFile(blob, filename)
  }

  const handleCopy = async () => {
    if (!outputText) return

    try {
      await navigator.clipboard.writeText(outputText)
    } catch (error) {
      console.error("Failed to copy:", error)
    }
  }

  const handleReset = () => {
    setInputText("")
    setSelectedFile(null)
    setOutputText("")
    setDocumentTitle("MyDocument")
    setClassName("TextProcessor")
    setTableName("text_data")
    setIsProcessing(false)
  }

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Type className="h-5 w-5 text-primary" />
              <span>Text Converter</span>
            </CardTitle>
            <CardDescription>
              Convert text to various programming languages and formats with advanced options
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Input Section */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="text-base font-medium">Input Text</Label>
                <div className="flex items-center space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowAdvanced(!showAdvanced)}
                    className="flex items-center space-x-2"
                  >
                    <Settings className="h-4 w-4" />
                    <span>Advanced</span>
                  </Button>
                </div>
              </div>

              {!inputText && (
                <FileDropzone
                  onFilesSelected={handleFileSelect}
                  acceptedFileTypes={SUPPORTED_TEXT_TYPES}
                  maxFiles={1}
                  multiple={false}
                  title="Drop a text file here or type below"
                  description="Supports TXT, HTML, CSS, JS, JSON files"
                />
              )}

              <Textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Enter or paste your text here..."
                className="min-h-32 font-mono text-sm"
              />

              {inputText && (
                <div className="text-xs text-muted-foreground">
                  {inputText.split("\n").length} lines, {inputText.length} characters, {inputText.split(/\s+/).length}{" "}
                  words
                </div>
              )}
            </div>

            {/* Configuration */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Output Format</Label>
                <Select value={outputFormat} onValueChange={setOutputFormat}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {supportedFormats.map((format) => (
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
                  placeholder="Enter title"
                />
              </div>

              {outputFormat === "java" && (
                <div className="space-y-2">
                  <Label>Class Name</Label>
                  <Input value={className} onChange={(e) => setClassName(e.target.value)} placeholder="ClassName" />
                </div>
              )}

              {outputFormat === "sql" && (
                <div className="space-y-2">
                  <Label>Table Name</Label>
                  <Input value={tableName} onChange={(e) => setTableName(e.target.value)} placeholder="table_name" />
                </div>
              )}
            </div>

            {/* Advanced Options */}
            {showAdvanced && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-4 p-4 bg-muted rounded-lg"
              >
                <h3 className="font-medium">Advanced Options</h3>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="flex items-center space-x-2">
                    <Switch id="timestamp" checked={addTimestamp} onCheckedChange={setAddTimestamp} />
                    <Label htmlFor="timestamp">Add Timestamp</Label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Switch id="lineNumbers" checked={addLineNumbers} onCheckedChange={setAddLineNumbers} />
                    <Label htmlFor="lineNumbers">Add Line Numbers</Label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Switch id="wrapLines" checked={wrapLines} onCheckedChange={setWrapLines} />
                    <Label htmlFor="wrapLines">Wrap Lines</Label>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>Indent Size</Label>
                    <Select value={indentSize} onValueChange={setIndentSize}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="2">2 spaces</SelectItem>
                        <SelectItem value="4">4 spaces</SelectItem>
                        <SelectItem value="8">8 spaces</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Line Endings</Label>
                    <Select value={lineEndings} onValueChange={(value: "LF" | "CRLF" | "CR") => setLineEndings(value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="LF">LF (Unix)</SelectItem>
                        <SelectItem value="CRLF">CRLF (Windows)</SelectItem>
                        <SelectItem value="CR">CR (Mac)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {wrapLines && (
                    <div className="space-y-2">
                      <Label>Max Line Length</Label>
                      <Input
                        value={maxLineLength}
                        onChange={(e) => setMaxLineLength(e.target.value)}
                        type="number"
                        min="40"
                        max="200"
                      />
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3">
              <motion.div className="flex-1" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Button onClick={handleConvert} disabled={isProcessing || !inputText.trim()} className="w-full">
                  {isProcessing ? "Converting..." : "Convert Text"}
                </Button>
              </motion.div>

              {outputText && (
                <>
                  <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                    <Button
                      onClick={() => setShowPreview(!showPreview)}
                      variant="outline"
                      className="flex items-center space-x-2 bg-transparent"
                    >
                      <Eye className="h-4 w-4" />
                      <span>{showPreview ? "Hide" : "Preview"}</span>
                    </Button>
                  </motion.div>

                  <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                    <Button
                      onClick={handleCopy}
                      variant="outline"
                      className="flex items-center space-x-2 bg-transparent"
                    >
                      <Copy className="h-4 w-4" />
                      <span>Copy</span>
                    </Button>
                  </motion.div>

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
                </>
              )}

              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Button onClick={handleReset} variant="outline" className="flex items-center space-x-2 bg-transparent">
                  <RotateCcw className="h-4 w-4" />
                  <span>Reset</span>
                </Button>
              </motion.div>
            </div>

            {/* Output Preview */}
            {outputText && showPreview && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-2"
              >
                <Label>Output Preview</Label>
                <div className="border rounded-lg p-4 bg-muted max-h-96 overflow-auto">
                  <pre className="text-xs font-mono whitespace-pre-wrap">{outputText}</pre>
                </div>
              </motion.div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      <ProgressLoader
        isVisible={isProcessing}
        progress={100}
        status="processing"
        message="Converting text format..."
        fileName={selectedFile?.name}
      />
    </div>
  )
}
