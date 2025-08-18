// Core image processing utilities
export interface ImageConversionOptions {
  format: "jpeg" | "png" | "webp" | "bmp" | "tiff" | "gif"
  quality?: number // 0-1 for lossy formats
  width?: number
  height?: number
  maintainAspectRatio?: boolean
}

export interface CropOptions {
  x: number
  y: number
  width: number
  height: number
}

export class ImageProcessor {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D

  constructor() {
    this.canvas = document.createElement("canvas")
    this.ctx = this.canvas.getContext("2d")!
  }

  // Convert image to different format
  async convertImage(file: File, options: ImageConversionOptions): Promise<Blob> {
    return new Promise((resolve, reject) => {
      const img = new Image()
      img.crossOrigin = "anonymous"

      img.onload = () => {
        try {
          const { width, height } = this.calculateDimensions(
            img.width,
            img.height,
            options.width,
            options.height,
            options.maintainAspectRatio ?? true,
          )

          this.canvas.width = width
          this.canvas.height = height

          // Clear canvas and draw image
          this.ctx.clearRect(0, 0, width, height)
          this.ctx.drawImage(img, 0, 0, width, height)

          // Convert to blob with specified format and quality
          this.canvas.toBlob(
            (blob) => {
              if (blob) {
                resolve(blob)
              } else {
                reject(new Error("Failed to convert image"))
              }
            },
            this.getMimeType(options.format),
            options.quality ?? 0.9,
          )
        } catch (error) {
          reject(error)
        }
      }

      img.onerror = () => reject(new Error("Failed to load image"))
      img.src = URL.createObjectURL(file)
    })
  }

  // Crop image
  async cropImage(file: File, cropOptions: CropOptions, outputFormat = "png"): Promise<Blob> {
    return new Promise((resolve, reject) => {
      const img = new Image()
      img.crossOrigin = "anonymous"

      img.onload = () => {
        try {
          this.canvas.width = cropOptions.width
          this.canvas.height = cropOptions.height

          this.ctx.clearRect(0, 0, cropOptions.width, cropOptions.height)
          this.ctx.drawImage(
            img,
            cropOptions.x,
            cropOptions.y,
            cropOptions.width,
            cropOptions.height,
            0,
            0,
            cropOptions.width,
            cropOptions.height,
          )

          this.canvas.toBlob(
            (blob) => {
              if (blob) {
                resolve(blob)
              } else {
                reject(new Error("Failed to crop image"))
              }
            },
            this.getMimeType(outputFormat as any),
            0.9,
          )
        } catch (error) {
          reject(error)
        }
      }

      img.onerror = () => reject(new Error("Failed to load image"))
      img.src = URL.createObjectURL(file)
    })
  }

  // Resize image
  async resizeImage(file: File, width: number, height: number, maintainAspectRatio = true): Promise<Blob> {
    const img = new Image()
    img.crossOrigin = "anonymous"

    return new Promise((resolve, reject) => {
      img.onload = () => {
        try {
          const dimensions = this.calculateDimensions(img.width, img.height, width, height, maintainAspectRatio)

          this.canvas.width = dimensions.width
          this.canvas.height = dimensions.height

          this.ctx.clearRect(0, 0, dimensions.width, dimensions.height)
          this.ctx.drawImage(img, 0, 0, dimensions.width, dimensions.height)

          this.canvas.toBlob(
            (blob) => {
              if (blob) {
                resolve(blob)
              } else {
                reject(new Error("Failed to resize image"))
              }
            },
            "image/png",
            0.9,
          )
        } catch (error) {
          reject(error)
        }
      }

      img.onerror = () => reject(new Error("Failed to load image"))
      img.src = URL.createObjectURL(file)
    })
  }

  // Convert images to PDF
  async imagesToPDF(files: File[]): Promise<Blob> {
    // We'll use jsPDF for this functionality
    const { jsPDF } = await import("jspdf")
    const pdf = new jsPDF()

    for (let i = 0; i < files.length; i++) {
      const file = files[i]
      const img = new Image()
      img.crossOrigin = "anonymous"

      await new Promise<void>((resolve, reject) => {
        img.onload = () => {
          try {
            // Calculate dimensions to fit page
            const pageWidth = pdf.internal.pageSize.getWidth()
            const pageHeight = pdf.internal.pageSize.getHeight()
            const imgAspectRatio = img.width / img.height
            const pageAspectRatio = pageWidth / pageHeight

            let imgWidth, imgHeight

            if (imgAspectRatio > pageAspectRatio) {
              imgWidth = pageWidth - 20 // 10mm margin on each side
              imgHeight = imgWidth / imgAspectRatio
            } else {
              imgHeight = pageHeight - 20 // 10mm margin on each side
              imgWidth = imgHeight * imgAspectRatio
            }

            const x = (pageWidth - imgWidth) / 2
            const y = (pageHeight - imgHeight) / 2

            if (i > 0) {
              pdf.addPage()
            }

            pdf.addImage(img, "JPEG", x, y, imgWidth, imgHeight)
            resolve()
          } catch (error) {
            reject(error)
          }
        }

        img.onerror = () => reject(new Error(`Failed to load image ${i + 1}`))
        img.src = URL.createObjectURL(file)
      })
    }

    return pdf.output("blob")
  }

  private calculateDimensions(
    originalWidth: number,
    originalHeight: number,
    targetWidth?: number,
    targetHeight?: number,
    maintainAspectRatio = true,
  ): { width: number; height: number } {
    if (!targetWidth && !targetHeight) {
      return { width: originalWidth, height: originalHeight }
    }

    if (!maintainAspectRatio) {
      return {
        width: targetWidth ?? originalWidth,
        height: targetHeight ?? originalHeight,
      }
    }

    const aspectRatio = originalWidth / originalHeight

    if (targetWidth && targetHeight) {
      const targetAspectRatio = targetWidth / targetHeight
      if (aspectRatio > targetAspectRatio) {
        return { width: targetWidth, height: targetWidth / aspectRatio }
      } else {
        return { width: targetHeight * aspectRatio, height: targetHeight }
      }
    }

    if (targetWidth) {
      return { width: targetWidth, height: targetWidth / aspectRatio }
    }

    if (targetHeight) {
      return { width: targetHeight * aspectRatio, height: targetHeight }
    }

    return { width: originalWidth, height: originalHeight }
  }

  private getMimeType(format: string): string {
    const mimeTypes: Record<string, string> = {
      jpeg: "image/jpeg",
      jpg: "image/jpeg",
      png: "image/png",
      webp: "image/webp",
      bmp: "image/bmp",
      tiff: "image/tiff",
      gif: "image/gif",
    }
    return mimeTypes[format.toLowerCase()] || "image/png"
  }
}

// Utility functions

export const getSupportedFormats = () => [
  { value: "jpeg", label: "JPEG", extension: ".jpg" },
  { value: "png", label: "PNG", extension: ".png" },
  { value: "webp", label: "WebP", extension: ".webp" },
  { value: "bmp", label: "BMP", extension: ".bmp" },
  { value: "tiff", label: "TIFF", extension: ".tiff" },
  { value: "gif", label: "GIF", extension: ".gif" },
]

export const isImageFile = (file: File): boolean => {
  return file.type.startsWith("image/")
}

export const getImageDimensions = (file: File): Promise<{ width: number; height: number }> => {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      resolve({ width: img.width, height: img.height })
      URL.revokeObjectURL(img.src)
    }
    img.onerror = () => reject(new Error("Failed to load image"))
    img.src = URL.createObjectURL(file)
  })
}
