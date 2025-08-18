"use client"

import { useCallback, useState } from "react"
import { useDropzone } from "react-dropzone"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Upload, X, FileImage } from "lucide-react"
import { cn } from "@/lib/utils"
import { SUPPORTED_IMAGE_TYPES, SUPPORTED_PDF_TYPES, MAX_FILE_SIZE_MB, fileManager } from "@/lib/fileUtils"
import { motion, AnimatePresence } from "framer-motion"

export interface FileDropzoneProps {
  onFilesSelected: (files: File[]) => void
  acceptedFileTypes?: string[]
  maxFiles?: number
  multiple?: boolean
  className?: string
  title?: string
  description?: string
}

export function FileDropzone({
  onFilesSelected,
  acceptedFileTypes = [...SUPPORTED_IMAGE_TYPES, ...SUPPORTED_PDF_TYPES],
  maxFiles = 10,
  multiple = true,
  className,
  title = "Drop your files here",
  description = "or click to browse",
}: FileDropzoneProps) {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])

  const onDrop = useCallback(
    (acceptedFiles: File[], rejectedFiles: any[]) => {
      // Validate files
      const validFiles = acceptedFiles.filter((file) => {
        const isValidType = fileManager.validateFileType(file, acceptedFileTypes)
        const isValidSize = fileManager.validateFileSize(file, MAX_FILE_SIZE_MB)
        return isValidType && isValidSize
      })

      if (validFiles.length > 0) {
        const newFiles = multiple ? [...selectedFiles, ...validFiles].slice(0, maxFiles) : validFiles.slice(0, 1)
        setSelectedFiles(newFiles)
        onFilesSelected(newFiles)
      }

      // Handle rejected files
      if (rejectedFiles.length > 0) {
        console.warn("Some files were rejected:", rejectedFiles)
      }
    },
    [acceptedFileTypes, maxFiles, multiple, onFilesSelected, selectedFiles],
  )

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: acceptedFileTypes.reduce((acc, type) => ({ ...acc, [type]: [] }), {}),
    maxFiles,
    multiple,
    maxSize: MAX_FILE_SIZE_MB * 1024 * 1024,
  })

  const removeFile = (index: number) => {
    const newFiles = selectedFiles.filter((_, i) => i !== index)
    setSelectedFiles(newFiles)
    onFilesSelected(newFiles)
  }

  const clearAll = () => {
    setSelectedFiles([])
    onFilesSelected([])
  }

  return (
    <div className={cn("space-y-4", className)}>
      <Card
        {...getRootProps()}
        className={cn(
          "border-2 border-dashed transition-colors cursor-pointer hover:border-primary/50",
          isDragActive ? "border-primary bg-primary/5" : "border-muted-foreground/25",
        )}
      >
        <CardContent className="p-8 text-center">
          <input {...getInputProps()} />
          <div className="flex flex-col items-center space-y-4">
            <div className={cn("p-4 rounded-full transition-colors", isDragActive ? "bg-primary/20" : "bg-muted/50")}>
              <Upload className={cn("h-8 w-8", isDragActive ? "text-primary" : "text-muted-foreground")} />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-foreground">{title}</h3>
              <p className="text-muted-foreground">{description}</p>
              <p className="text-sm text-muted-foreground mt-2">
                Max file size: {MAX_FILE_SIZE_MB}MB • Max files: {maxFiles}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Selected Files */}
      <AnimatePresence>
        {selectedFiles.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-3"
          >
            <div className="flex items-center justify-between">
              <h4 className="font-medium text-foreground">Selected Files ({selectedFiles.length})</h4>
              <Button variant="outline" size="sm" onClick={clearAll}>
                Clear All
              </Button>
            </div>

            <div className="space-y-2">
              {selectedFiles.map((file, index) => (
                <motion.div
                  key={`${file.name}-${index}`}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="flex items-center justify-between p-3 bg-muted/30 rounded-lg"
                >
                  <div className="flex items-center space-x-3">
                    <FileImage className="h-5 w-5 text-primary" />
                    <div>
                      <p className="font-medium text-sm text-foreground truncate max-w-[200px]">{file.name}</p>
                      <p className="text-xs text-muted-foreground">{fileManager.formatFileSize(file.size)}</p>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => removeFile(index)}>
                    <X className="h-4 w-4" />
                  </Button>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
