"use client"

import dynamic from "next/dynamic"

// This is a new, small client component.
// Its only job is to dynamically load your main tool.
const ImageConverter = dynamic(() => import("@/components/image-converter"), {
  ssr: false, // This is allowed here because we are in a Client Component.
  loading: () => (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
    </div>
  ),
})

export default function ImageConverterLoader() {
  return <ImageConverter />
}