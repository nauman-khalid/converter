"use client"

// 1. Import 'useMemo' from react
import { useState, useCallback, useMemo } from "react"
// 2. Import the CLASSES, not the instances
import { ImageProcessor, type ImageConversionOptions, type CropOptions } from "@/lib/imageUtils"
import { PDFProcessor, type PDFToImageOptions } from "@/lib/pdfUtils"
import { fileManager, type ProgressCallback } from "@/lib/fileUtils"

export interface ProcessingState {
  isProcessing: boolean
  progress: number
  status: "idle" | "processing" | "completed" | "error"
  message: string
  results: Blob[]
  error?: string
}

export function useFileProcessing() {
  const [state, setState] = useState<ProcessingState>({
    isProcessing: false,
    progress: 0,
    status: "idle",
    message: "",
    results: [],
  })

  // 3. THE FIX: Create the processor instances safely inside the hook
  const imageProcessor = useMemo(() => new ImageProcessor(), []);
  const pdfProcessor = useMemo(() => new PDFProcessor(), []);


  const updateProgress: ProgressCallback = useCallback((progress: number) => {
    setState((prev) => ({ ...prev, progress }))
  }, [])

  const convertImages = useCallback(
    async (files: File[], options: ImageConversionOptions) => {
      setState({
        isProcessing: true,
        progress: 0,
        status: "processing",
        message: "Converting images...",
        results: [],
      })

      try {
        const results = await fileManager.processFiles(
          files,
          // 4. Use the instance we created above
          async (file) => await imageProcessor.convertImage(file, options),
          updateProgress,
        )

        setState({
          isProcessing: false,
          progress: 100,
          status: "completed",
          message: "Conversion completed!",
          results,
        })

        return results
      } catch (error) {
        setState({
          isProcessing: false,
          progress: 0,
          status: "error",
          message: "Conversion failed",
          results: [],
          error: error instanceof Error ? error.message : "Unknown error",
        })
        throw error
      }
    },
    [updateProgress, imageProcessor], // 5. Add the instance to the dependency array
  )

  const convertPDFToImages = useCallback(async (file: File, options: PDFToImageOptions = {}) => {
    setState({
      isProcessing: true,
      progress: 0,
      status: "processing",
      message: "Converting PDF to images...",
      results: [],
    })

    try {
      // Use the instance we created
      const results = await pdfProcessor.pdfToImages(file, options)

      setState({
        isProcessing: false,
        progress: 100,
        status: "completed",
        message: "PDF conversion completed!",
        results,
      })

      return results
    } catch (error) {
      setState({
        isProcessing: false,
        progress: 0,
        status: "error",
        message: "PDF conversion failed",
        results: [],
        error: error instanceof Error ? error.message : "Unknown error",
      })
      throw error
    }
  }, [pdfProcessor]) // Add the instance to the dependency array

  const mergePDFs = useCallback(async (files: File[]) => {
    setState({
      isProcessing: true,
      progress: 0,
      status: "processing",
      message: "Merging PDFs...",
      results: [],
    })

    try {
      // Use the instance we created
      const result = await pdfProcessor.mergePDFs(files)

      setState({
        isProcessing: false,
        progress: 100,
        status: "completed",
        message: "PDF merge completed!",
        results: [result],
      })

      return result
    } catch (error) {
      setState({
        isProcessing: false,
        progress: 0,
        status: "error",
        message: "PDF merge failed",
        results: [],
        error: error instanceof Error ? error.message : "Unknown error",
      })
      throw error
    }
  }, [pdfProcessor]) // Add the instance to the dependency array

  const cropImage = useCallback(async (file: File, cropOptions: CropOptions, format = "png") => {
    setState({
      isProcessing: true,
      progress: 0,
      status: "processing",
      message: "Cropping image...",
      results: [],
    })

    try {
      // Use the instance we created
      const result = await imageProcessor.cropImage(file, cropOptions, format)

      setState({
        isProcessing: false,
        progress: 100,
        status: "completed",
        message: "Image cropped successfully!",
        results: [result],
      })

      return result
    } catch (error) {
      setState({
        isProcessing: false,
        progress: 0,
        status: "error",
        message: "Image cropping failed",
        results: [],
        error: error instanceof Error ? error.message : "Unknown error",
      })
      throw error
    }
  }, [imageProcessor]) // Add the instance to the dependency array

  const resizeImage = useCallback(async (file: File, width: number, height: number, maintainAspectRatio = true) => {
    setState({
      isProcessing: true,
      progress: 0,
      status: "processing",
      message: "Resizing image...",
      results: [],
    })

    try {
      // Use the instance we created
      const result = await imageProcessor.resizeImage(file, width, height, maintainAspectRatio)

      setState({
        isProcessing: false,
        progress: 100,
        status: "completed",
        message: "Image resized successfully!",
        results: [result],
      })

      return result
    } catch (error) {
      setState({
        isProcessing: false,
        progress: 0,
        status: "error",
        message: "Image resizing failed",
        results: [],
        error: error instanceof Error ? error.message : "Unknown error",
      })
      throw error
    }
  }, [imageProcessor]) // Add the instance to the dependency array

  const imagesToPDF = useCallback(async (files: File[]) => {
    setState({
      isProcessing: true,
      progress: 0,
      status: "processing",
      message: "Converting images to PDF...",
      results: [],
    })

    try {
      // Use the instance we created
      const result = await imageProcessor.imagesToPDF(files)

      setState({
        isProcessing: false,
        progress: 100,
        status: "completed",
        message: "Images converted to PDF!",
        results: [result],
      })

      return result
    } catch (error) {
      setState({
        isProcessing: false,
        progress: 0,
        status: "error",
        message: "Image to PDF conversion failed",
        results: [],
        error: error instanceof Error ? error.message : "Unknown error",
      })
      throw error
    }
  }, [imageProcessor]) // Add the instance to the dependency array

  const reset = useCallback(() => {
    setState({
      isProcessing: false,
      progress: 0,
      status: "idle",
      message: "",
      results: [],
    })
  }, [])

  return {
    ...state,
    convertImages,
    convertPDFToImages,
    mergePDFs,
    cropImage,
    resizeImage,
    imagesToPDF,
    reset,
  }
}
