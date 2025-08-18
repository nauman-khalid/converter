import type { Metadata } from "next"
import { PageHeader } from "@/components/page-header"
// Import the loader component
import PdfToImagesLoader from "@/components/pdf-to-images-loader"

export const metadata: Metadata = {
  title: "PDF to Images - ConvertPro",
  description: "Extract images from PDF files with high quality and custom resolution settings.",
}

// This page is a Server Component that uses the loader.
export default function PdfToImagesPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/20">
      <PageHeader
        title="PDF to Images"
        description="Extract high-quality images from PDF files with custom settings"
        backHref="/"
      />
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* The loader safely handles rendering the client-side tool. */}
          <PdfToImagesLoader />
        </div>
      </div>
    </div>
  )
}
