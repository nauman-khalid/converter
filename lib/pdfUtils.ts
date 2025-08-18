export interface PDFToImageOptions {
  scale?: number
  format?: "png" | "jpeg"
  quality?: number
  pageNumbers?: number[] // specific pages to convert, if empty converts all
}

export class PDFProcessor {
  private async initializePDFJS() {
    if (typeof window === "undefined") {
      throw new Error("PDF processing is only available in the browser")
    }

    const pdfjsLib = await import("pdfjs-dist")

    // Only set worker source if not already set
    if (!pdfjsLib.GlobalWorkerOptions.workerSrc) {
      pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdn.jsdelivr.net/npm/pdfjs-dist@5.4.54/build/pdf.worker.mjs`
    }

    return pdfjsLib
  }

  // Convert PDF pages to images
  async pdfToImages(file: File, options: PDFToImageOptions = {}): Promise<Blob[]> {
    const { scale = 2.0, format = "png", quality = 0.9, pageNumbers = [] } = options

    try {
      const pdfjsLib = await this.initializePDFJS()
      const arrayBuffer = await file.arrayBuffer()
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise
      const images: Blob[] = []

      const totalPages = pdf.numPages
      const pagesToProcess = pageNumbers.length > 0 ? pageNumbers : Array.from({ length: totalPages }, (_, i) => i + 1)

      for (const pageNum of pagesToProcess) {
        if (pageNum < 1 || pageNum > totalPages) continue

        const page = await pdf.getPage(pageNum)
        const viewport = page.getViewport({ scale })

        const canvas = document.createElement("canvas")
        const context = canvas.getContext("2d")!
        canvas.height = viewport.height
        canvas.width = viewport.width

        const renderContext = {
          canvasContext: context,
          viewport: viewport,
        }

        await page.render(renderContext).promise

        const blob = await new Promise<Blob>((resolve, reject) => {
          canvas.toBlob(
            (blob) => {
              if (blob) {
                resolve(blob)
              } else {
                reject(new Error(`Failed to convert page ${pageNum} to image`))
              }
            },
            format === "jpeg" ? "image/jpeg" : "image/png",
            quality,
          )
        })

        images.push(blob)
      }

      return images
    } catch (error) {
      throw new Error(`Failed to convert PDF to images: ${error instanceof Error ? error.message : "Unknown error"}`)
    }
  }

  // Merge multiple PDFs into one
  async mergePDFs(files: File[]): Promise<Blob> {
    try {
      const { PDFDocument } = await import("pdf-lib")
      const mergedPdf = await PDFDocument.create()

      for (const file of files) {
        const arrayBuffer = await file.arrayBuffer()
        const pdf = await PDFDocument.load(arrayBuffer)
        const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices())
        copiedPages.forEach((page) => mergedPdf.addPage(page))
      }

      const pdfBytes = await mergedPdf.save()
      return new Blob([pdfBytes], { type: "application/pdf" })
    } catch (error) {
      throw new Error(`Failed to merge PDFs: ${error instanceof Error ? error.message : "Unknown error"}`)
    }
  }

  // Get PDF metadata
  async getPDFInfo(file: File): Promise<{
    numPages: number
    title?: string
    author?: string
    subject?: string
    creator?: string
  }> {
    try {
      const pdfjsLib = await this.initializePDFJS()
      const arrayBuffer = await file.arrayBuffer()
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise
      const metadata = await pdf.getMetadata()

      return {
        numPages: pdf.numPages,
        title: metadata.info?.Title,
        author: metadata.info?.Author,
        subject: metadata.info?.Subject,
        creator: metadata.info?.Creator,
      }
    } catch (error) {
      throw new Error(`Failed to get PDF info: ${error instanceof Error ? error.message : "Unknown error"}`)
    }
  }
}


export const isPDFFile = (file: File): boolean => {
  return file.type === "application/pdf"
}

export const validatePDFFile = async (file: File): Promise<boolean> => {
  try {
    await pdfProcessor.getPDFInfo(file)
    return true
  } catch {
    return false
  }
}
