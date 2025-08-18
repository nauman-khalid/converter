"use client"

import dynamic from "next/dynamic"

// This is a new Client Component responsible for loading your tool.
// Using `ssr: false` is allowed here because of the "use client" directive.
const ImageResizer = dynamic(() => import("@/components/image-resizer"), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
    </div>
  ),
})

export default function ImageResizerLoader() {
  return <ImageResizer />
}
