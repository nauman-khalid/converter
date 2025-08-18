"use client"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ImageConverter } from "./image-converter"
import { ImageCropper } from "./image-cropper"
import { ImageResizer } from "./image-resizer"
import { ImageToPDF } from "./image-to-pdf"
import { PDFToImages } from "./pdf-to-images"
import { PDFMerger } from "./pdf-merger"
import { FileImage, Scissors, Maximize, FileText, Layers, ArrowLeftRight } from "lucide-react"
import { motion } from "framer-motion"

export function ToolsTabs() {
  return (
    <section id="tools-section" className="container mx-auto px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        viewport={{ once: true }}
        className="text-center mb-8"
      >
        <h1 className="text-3xl lg:text-4xl font-bold text-foreground mb-4">Professional Conversion Tools</h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Choose from our comprehensive suite of image and PDF processing tools
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        viewport={{ once: true }}
      >
        <Tabs defaultValue="image-converter" className="w-full">
          <TabsList className="grid w-full grid-cols-3 lg:grid-cols-6 mb-8">
            {[
              { value: "image-converter", icon: ArrowLeftRight, label: "Convert" },
              { value: "image-cropper", icon: Scissors, label: "Crop" },
              { value: "image-resizer", icon: Maximize, label: "Resize" },
              { value: "image-to-pdf", icon: FileText, label: "To PDF" },
              { value: "pdf-to-images", icon: FileImage, label: "To Images" },
              { value: "pdf-merger", icon: Layers, label: "Merge PDF" },
            ].map((tab, index) => (
              <motion.div
                key={tab.value}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                transition={{ duration: 0.2 }}
              >
                <TabsTrigger value={tab.value} className="flex items-center space-x-2 w-full">
                  <tab.icon className="h-4 w-4" />
                  <span className="hidden sm:inline">{tab.label}</span>
                </TabsTrigger>
              </motion.div>
            ))}
          </TabsList>

          <TabsContent value="image-converter">
            <ImageConverter />
          </TabsContent>

          <TabsContent value="image-cropper">
            <ImageCropper />
          </TabsContent>

          <TabsContent value="image-resizer">
            <ImageResizer />
          </TabsContent>

          <TabsContent value="image-to-pdf">
            <ImageToPDF />
          </TabsContent>

          <TabsContent value="pdf-to-images">
            <PDFToImages />
          </TabsContent>

          <TabsContent value="pdf-merger">
            <PDFMerger />
          </TabsContent>
        </Tabs>
      </motion.div>
    </section>
  )
}
