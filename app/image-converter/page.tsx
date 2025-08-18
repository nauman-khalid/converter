import type { Metadata } from "next"
import { PageHeader } from "@/components/page-header"
// Import the new loader component we just created
import ImageConverterLoader from "@/components/image-converter-loader"

export const metadata: Metadata = {
  title: "Image Converter - ConvertPro",
  description: "Convert images between all major formats with quality control.",
}

// This page remains a clean Server Component.
export default function ImageConverterPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/20">
      <PageHeader
        title="Image Converter"
        description="Convert images between all major formats with quality control"
        backHref="/"
      />
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* We render the loader, which will handle the client-side dynamic import. */}
          <ImageConverterLoader />
        </div>
      </div>
    </div>
  )
}