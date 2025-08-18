import type { Metadata } from "next"
import { PageHeader } from "@/components/page-header"
// Import the new loader component
import ImageToPdfLoader from "@/components/image-to-pdf-loader"

export const metadata: Metadata = {
  title: "Image to PDF - ConvertPro",
  description: "Convert multiple images to PDF with custom page sizes, margins, and layout options.",
}

// This page is now a clean Server Component.
export default function ImageToPdfPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/20">
      <PageHeader
        title="Image to PDF"
        description="Convert multiple images to PDF with custom layouts and settings"
        backHref="/"
      />
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* We render the loader, which handles loading the tool on the client-side. */}
          <ImageToPdfLoader />
        </div>
      </div>
    </div>
  )
}
