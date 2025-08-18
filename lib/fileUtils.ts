// File handling utilities
export type ProgressCallback = (progress: number) => void

export class FileManager {
  // Download file with proper naming
  downloadFile(blob: Blob, filename: string): void {
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  // Generate filename with timestamp
  generateFilename(originalName: string, suffix = "", extension?: string): string {
    const timestamp = new Date().toISOString().slice(0, 19).replace(/[:.]/g, "-")
    const baseName = originalName.replace(/\.[^/.]+$/, "")
    const ext = extension || this.getFileExtension(originalName)

    return `${baseName}${suffix ? `_${suffix}` : ""}_${timestamp}${ext}`
  }

  // Get file extension
  getFileExtension(filename: string): string {
    const lastDot = filename.lastIndexOf(".")
    return lastDot !== -1 ? filename.slice(lastDot) : ""
  }

  // Format file size
  formatFileSize(bytes: number): string {
    if (bytes === 0) return "0 Bytes"

    const k = 1024
    const sizes = ["Bytes", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))

    return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
  }

  // Validate file type
  validateFileType(file: File, allowedTypes: string[]): boolean {
    return allowedTypes.some((type) => {
      if (type.endsWith("/*")) {
        return file.type.startsWith(type.slice(0, -1))
      }
      return file.type === type
    })
  }

  // Validate file size
  validateFileSize(file: File, maxSizeInMB: number): boolean {
    const maxSizeInBytes = maxSizeInMB * 1024 * 1024
    return file.size <= maxSizeInBytes
  }

  // Process files with progress tracking
  async processFiles<T>(
    files: File[],
    processor: (file: File, index: number) => Promise<T>,
    onProgress?: ProgressCallback,
  ): Promise<T[]> {
    const results: T[] = []

    for (let i = 0; i < files.length; i++) {
      const result = await processor(files[i], i)
      results.push(result)

      if (onProgress) {
        const progress = ((i + 1) / files.length) * 100
        onProgress(progress)
      }
    }

    return results
  }

  // Create ZIP file from multiple files
  async createZip(files: { name: string; blob: Blob }[]): Promise<Blob> {
    const JSZip = (await import("jszip")).default
    const zip = new JSZip()

    files.forEach(({ name, blob }) => {
      zip.file(name, blob)
    })

    return await zip.generateAsync({ type: "blob" })
  }
}

export const fileManager = new FileManager()

// Common file type constants
export const SUPPORTED_IMAGE_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/bmp",
  "image/tiff",
  "image/gif",
]

export const SUPPORTED_PDF_TYPES = ["application/pdf"]

export const MAX_FILE_SIZE_MB = 50 // 50MB limit per file
export const MAX_FILES_COUNT = 20 // Maximum 20 files at once
