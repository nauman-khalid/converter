import type { Metadata } from "next"
import SpreadsheetConverter from "@/components/spreadsheet-converter"
import { PageHeader } from "@/components/page-header"

export const metadata: Metadata = {
  title: "Spreadsheet Converter - ConvertPro",
  description: "Convert between Excel, CSV, Google Sheets, and other spreadsheet formats.",
}

export default function SpreadsheetConverterPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/20">
      <PageHeader
        title="Spreadsheet Converter"
        description="Convert between Excel, CSV, Google Sheets, and other formats"
        backHref="/"
      />
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <SpreadsheetConverter />
        </div>
      </div>
    </div>
  )
}
