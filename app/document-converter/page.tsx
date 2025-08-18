"use client"

import dynamic from "next/dynamic"
import { PageHeader } from "@/components/page-header"

const DocumentConverter = dynamic(() => import("@/components/document-converter"), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
    </div>
  ),
})

export default function DocumentConverterPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/20">
      <PageHeader title="Document Converter" description="Convert documents between PDF, DOCX, TXT, HTML, and more" />
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <DocumentConverter />
        </div>
      </div>
    </div>
  )
}
