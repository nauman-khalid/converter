import { PDFDocument, rgb, StandardFonts } from "pdf-lib"
import * as pdfjsLib from "pdfjs-dist"

// Set up PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdn.jsdelivr.net/npm/pdfjs-dist@5.4.54/build/pdf.worker.mjs"

export interface DocumentConversionOptions {
  fontSize?: number
  fontFamily?: string
  margins?: {
    top: number
    right: number
    bottom: number
    left: number
  }
  pageSize?: "A4" | "Letter" | "Legal"
  quality?: "high" | "medium" | "low"
}

export class DocumentProcessor {
  private static readonly PAGE_SIZES = {
    A4: { width: 595, height: 842 },
    Letter: { width: 612, height: 792 },
    Legal: { width: 612, height: 1008 },
  }

  // Convert text to PDF
  static async textToPdf(text: string, filename: string, options: DocumentConversionOptions = {}): Promise<Blob> {
    const { fontSize = 12, margins = { top: 50, right: 50, bottom: 50, left: 50 }, pageSize = "A4" } = options

    const pdfDoc = await PDFDocument.create()
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica)
    const { width, height } = this.PAGE_SIZES[pageSize]

    const lines = text.split("\n")
    const lineHeight = fontSize * 1.2
    const maxWidth = width - margins.left - margins.right
    const maxHeight = height - margins.top - margins.bottom

    let currentPage = pdfDoc.addPage([width, height])
    let yPosition = height - margins.top

    for (const line of lines) {
      // Word wrap logic
      const words = line.split(" ")
      let currentLine = ""

      for (const word of words) {
        const testLine = currentLine + (currentLine ? " " : "") + word
        const textWidth = font.widthOfTextAtSize(testLine, fontSize)

        if (textWidth <= maxWidth) {
          currentLine = testLine
        } else {
          if (currentLine) {
            // Check if we need a new page
            if (yPosition - lineHeight < margins.bottom) {
              currentPage = pdfDoc.addPage([width, height])
              yPosition = height - margins.top
            }

            currentPage.drawText(currentLine, {
              x: margins.left,
              y: yPosition,
              size: fontSize,
              font,
              color: rgb(0, 0, 0),
            })

            yPosition -= lineHeight
          }
          currentLine = word
        }
      }

      // Draw remaining text
      if (currentLine) {
        if (yPosition - lineHeight < margins.bottom) {
          currentPage = pdfDoc.addPage([width, height])
          yPosition = height - margins.top
        }

        currentPage.drawText(currentLine, {
          x: margins.left,
          y: yPosition,
          size: fontSize,
          font,
          color: rgb(0, 0, 0),
        })

        yPosition -= lineHeight
      }
    }

    const pdfBytes = await pdfDoc.save()
    return new Blob([pdfBytes], { type: "application/pdf" })
  }

  // Convert PDF to text
  static async pdfToText(file: File): Promise<string> {
    const arrayBuffer = await file.arrayBuffer()
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise
    let fullText = ""

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i)
      const textContent = await page.getTextContent()
      const pageText = textContent.items.map((item: any) => item.str).join(" ")
      fullText += pageText + "\n\n"
    }

    return fullText.trim()
  }

  // Convert HTML to text
  static htmlToText(html: string): string {
    if (typeof document === "undefined") {
      // Server-side fallback: simple regex-based HTML stripping
      return html
        .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "")
        .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "")
        .replace(/<[^>]*>/g, "")
        .replace(/&nbsp;/g, " ")
        .replace(/&amp;/g, "&")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .replace(/\s+/g, " ")
        .trim()
    }

    // Create a temporary DOM element to parse HTML
    const tempDiv = document.createElement("div")
    tempDiv.innerHTML = html

    // Remove script and style elements
    const scripts = tempDiv.querySelectorAll("script, style")
    scripts.forEach((el) => el.remove())

    // Get text content and clean up whitespace
    return tempDiv.textContent || tempDiv.innerText || ""
  }

  // Convert text to HTML
  static textToHtml(text: string, title = "Document"): string {
    const escapedText = text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;")

    const htmlContent = escapedText
      .split("\n")
      .map((line) => (line.trim() ? `<p>${line}</p>` : "<br>"))
      .join("\n")

    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title}</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            line-height: 1.6;
            max-width: 800px;
            margin: 0 auto;
            padding: 20px;
            color: #333;
        }
        p {
            margin-bottom: 1em;
        }
    </style>
</head>
<body>
    ${htmlContent}
</body>
</html>`
  }

  // Convert text to Python script
  static textToPython(text: string, scriptName = "script"): string {
    const lines = text.split("\n")
    const pythonContent = lines.map((line) => `print("${line.replace(/"/g, '\\"')}")`).join("\n")

    return `#!/usr/bin/env python3
"""
Generated Python script from text content
Script name: ${scriptName}
Generated on: ${new Date().toISOString()}
"""

def main():
    """Main function to execute the script"""
    ${pythonContent
      .split("\n")
      .map((line) => "    " + line)
      .join("\n")}

if __name__ == "__main__":
    main()
`
  }

  // Convert text to Markdown
  static textToMarkdown(text: string, title = "Document"): string {
    const lines = text.split("\n")
    let markdown = `# ${title}\n\n`

    for (const line of lines) {
      if (line.trim()) {
        // Simple heuristics for markdown formatting
        if (line.match(/^\d+\./)) {
          markdown += `${line}\n`
        } else if (line.match(/^[-*]/)) {
          markdown += `${line}\n`
        } else if (line.length < 60 && !line.includes(".")) {
          markdown += `## ${line}\n\n`
        } else {
          markdown += `${line}\n\n`
        }
      } else {
        markdown += "\n"
      }
    }

    return markdown
  }

  // Convert text to JSON
  static textToJson(text: string): string {
    const lines = text.split("\n").filter((line) => line.trim())
    const jsonData = {
      content: text,
      lines: lines,
      metadata: {
        lineCount: lines.length,
        characterCount: text.length,
        wordCount: text.split(/\s+/).length,
        createdAt: new Date().toISOString(),
      },
    }

    return JSON.stringify(jsonData, null, 2)
  }

  // Convert text to CSV
  static textToCsv(text: string): string {
    const lines = text.split("\n")
    let csv = "Line Number,Content\n"

    lines.forEach((line, index) => {
      const escapedLine = `"${line.replace(/"/g, '""')}"`
      csv += `${index + 1},${escapedLine}\n`
    })

    return csv
  }

  // Simple DOCX to text conversion (basic implementation)
  static async docxToText(file: File): Promise<string> {
    // This is a simplified implementation
    // In a real application, you'd use a library like mammoth.js
    try {
      const text = await file.text()

      if (typeof DOMParser === "undefined") {
        // Server-side fallback: basic XML text extraction
        return text
          .replace(/<[^>]*>/g, " ")
          .replace(/\s+/g, " ")
          .trim()
      }

      // Basic XML parsing to extract text content
      const parser = new DOMParser()
      const doc = parser.parseFromString(text, "application/xml")
      const textNodes = doc.querySelectorAll("w\\:t, t")

      return Array.from(textNodes)
        .map((node) => node.textContent)
        .join(" ")
        .replace(/\s+/g, " ")
        .trim()
    } catch (error) {
      console.error("DOCX parsing error:", error)
      return "Error: Unable to parse DOCX file. Please try converting to PDF first."
    }
  }

  // Get supported input formats
  static getSupportedInputFormats() {
    return [
      { label: "PDF", value: "pdf", extension: "pdf", mimeType: "application/pdf" },
      { label: "Text", value: "txt", extension: "txt", mimeType: "text/plain" },
      { label: "HTML", value: "html", extension: "html", mimeType: "text/html" },
      {
        label: "DOCX",
        value: "docx",
        extension: "docx",
        mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      },
      { label: "RTF", value: "rtf", extension: "rtf", mimeType: "application/rtf" },
    ]
  }

  // Get supported output formats
  static getSupportedOutputFormats() {
    return [
      { label: "PDF", value: "pdf", extension: "pdf" },
      { label: "Text", value: "txt", extension: "txt" },
      { label: "HTML", value: "html", extension: "html" },
      { label: "Python", value: "py", extension: "py" },
      { label: "Markdown", value: "md", extension: "md" },
      { label: "JSON", value: "json", extension: "json" },
      { label: "CSV", value: "csv", extension: "csv" },
    ]
  }
}

export const SUPPORTED_DOCUMENT_TYPES = [
  "application/pdf",
  "text/plain",
  "text/html",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/rtf",
  "application/msword",
]
