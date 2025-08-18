"use client"

import dynamic from "next/dynamic"

// This is a new Client Component. Its only job is to load your main tool.
// Because this has "use client", using `ssr: false` here is allowed.
const ImageCropper = dynamic(() => import("@/components/image-cropper"), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
    </div>
  ),
})

export default function ImageCropperLoader() {
  return <ImageCropper />
}
