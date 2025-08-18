"use client"

import dynamic from "next/dynamic"
import { PageHeader } from "@/components/page-header"

const forceDynamic = "force-dynamic"

const WatermarkRemover = dynamic(() => import("@/components/watermark-remover"), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
    </div>
  ),
})

export default function WatermarkRemoverPage() {
  return (
    <div className="min-h-screen bg-background">
      <PageHeader
        title="AI Watermark Remover"
        description="Remove watermarks from images using advanced AI technology"
        backHref="/"
      />
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <WatermarkRemover />
        </div>
      </div>
    </div>
  )
}
