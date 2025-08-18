"use client"

import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { FileImage, FileText, Scissors, Maximize, Layers, ArrowRight, FileSpreadsheet, Type, Files } from "lucide-react"
import { motion } from "framer-motion"

const tools = [
  {
    icon: FileImage,
    title: "Image Converter",
    description: "Convert between JPG, PNG, WebP, BMP, TIFF, and GIF formats",
    features: ["All major formats", "Batch processing", "Quality control"],
    href: "/image-converter",
  },
  {
    icon: Scissors,
    title: "Image Cropper",
    description: "Crop images with precision using advanced tools",
    features: ["Aspect ratio lock", "Free form crop", "Preview in real-time"],
    href: "/image-cropper",
  },
  {
    icon: Maximize,
    title: "Image Resizer",
    description: "Resize images while maintaining quality and aspect ratio",
    features: ["Custom dimensions", "Aspect ratio options", "Quality optimization"],
    href: "/image-resizer",
  },
  {
    icon: FileText,
    title: "Image to PDF",
    description: "Convert images to PDF documents with custom layouts",
    features: ["Multiple layouts", "Custom sizing", "Merge multiple images"],
    href: "/image-to-pdf",
  },
  {
    icon: Layers,
    title: "PDF to Images",
    description: "Extract images from PDF files in high quality",
    features: ["High resolution", "Page selection", "Batch export"],
    href: "/pdf-to-images",
  },
  {
    icon: Files,
    title: "PDF Merger",
    description: "Combine multiple PDF files into a single document",
    features: ["Drag & drop order", "Page range selection", "Bookmarks preserved"],
    href: "/pdf-merger",
  },
  {
    icon: FileText,
    title: "Document Converter",
    description: "Convert documents between PDF, DOCX, TXT, HTML, and more",
    features: ["Multiple formats", "Batch processing", "Quality preservation"],
    href: "/document-converter",
  },
  {
    icon: Type,
    title: "Text Converter",
    description: "Convert text to various programming languages and formats",
    features: ["Code generation", "Multiple languages", "Syntax highlighting"],
    href: "/text-converter",
  },
  {
    icon: FileSpreadsheet,
    title: "Spreadsheet Converter",
    description: "Convert between Excel, CSV, JSON, and other spreadsheet formats",
    features: ["Data parsing", "Format detection", "Preview support"],
    href: "/spreadsheet-converter",
  },
]

export function ToolsGrid() {
  return (
    <section className="py-20 bg-muted/30">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-4">Professional Conversion Tools</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Everything you need to work with images, PDFs, documents, and spreadsheets, all in one place
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tools.map((tool, index) => (
            <motion.div
              key={tool.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              viewport={{ once: true }}
            >
              <Card className="h-full hover:shadow-lg transition-shadow duration-300 group">
                <CardHeader>
                  <div className="flex items-center space-x-3 mb-2">
                    <div className="p-2 bg-primary/10 rounded-lg group-hover:bg-primary/20 transition-colors">
                      <tool.icon className="h-6 w-6 text-primary" />
                    </div>
                    <CardTitle className="text-xl">{tool.title}</CardTitle>
                  </div>
                  <CardDescription className="text-base">{tool.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 mb-4">
                    {tool.features.map((feature) => (
                      <li key={feature} className="flex items-center text-sm text-muted-foreground">
                        <div className="w-1.5 h-1.5 bg-primary rounded-full mr-2" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <Link href={tool.href}>
                    <Button className="w-full group-hover:bg-primary/90 transition-colors">
                      Use Tool
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
