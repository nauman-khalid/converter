import type { Metadata } from "next"
import TextConverter from "@/components/text-converter"
import { PageHeader } from "@/components/page-header"

export const metadata: Metadata = {
  title: "Text Converter - ConvertPro",
  description: "Convert text to various formats: HTML, Python, Markdown, JSON, and more.",
}

export default function TextConverterPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/20">
      <PageHeader
        title="Text Converter"
        description="Convert text to HTML, Python, Markdown, JSON, and more formats"
        backHref="/"
      />
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <TextConverter />
        </div>
      </div>
    </div>
  )
}
