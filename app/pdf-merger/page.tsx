import type { Metadata } from "next"
import { PageHeader } from "@/components/page-header"
// Import the new loader component
import PdfMergerLoader from "@/components/pdf-merger-loader"

export const metadata: Metadata = {
  title: "PDF Merger - ConvertPro",
  description: "Merge multiple PDF files into a single document with drag-and-drop reordering.",
}

// This page is now a clean Server Component.
export default function PdfMergerPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/20">
      <PageHeader
        title="PDF Merger"
        description="Merge multiple PDF files with drag-and-drop reordering"
        backHref="/"
      />
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* We render the loader, which handles loading the tool on the client-side. */}
          <PdfMergerLoader />
        </div>
      </div>
    </div>
  )
}
