"use client"

import dynamic from "next/dynamic"

// This new Client Component will safely load your tool.
// `ssr: false` is allowed here because of the "use client" directive.
const ImageToPdf = dynamic(() => import("@/components/image-to-pdf"), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
    </div>
  ),
})

export default function ImageToPdfLoader() {
  return <ImageToPdf />
}
