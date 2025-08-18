import type { Metadata } from "next"
import { PageHeader } from "@/components/page-header"
// Import the new loader component we just created
import ImageCropperLoader from "@/components/image-cropper-loader"

export const metadata: Metadata = {
  title: "Image Cropper - ConvertPro",
  description: "Crop and resize images with precision and custom aspect ratios.",
}

// This page remains a clean Server Component.
export default function ImageCropperPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/20">
      <PageHeader
        title="Image Cropper"
        description="Crop and resize images with precision and custom aspect ratios"
        backHref="/"
      />
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* We render the loader, which handles the client-side dynamic import. */}
          <ImageCropperLoader />
        </div>
      </div>
    </div>
  )
}
