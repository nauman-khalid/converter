import type { Metadata } from "next"
import { PageHeader } from "@/components/page-header"
// Import the new loader component we will create next
import ImageResizerLoader from "@/components/image-resizer-loader"

export const metadata: Metadata = {
  title: "Image Resizer - ConvertPro",
  description: "Resize images while maintaining quality and aspect ratio.",
}

// This page is now a clean Server Component.
export default function ImageResizerPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/20">
      <PageHeader
        title="Image Resizer"
        description="Resize images to exact dimensions or by percentage"
        backHref="/"
      />
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* We render the loader, which will handle loading the tool on the client-side. */}
          <ImageResizerLoader />
        </div>
      </div>
    </div>
  )
}
