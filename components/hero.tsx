"use client"

import { Button } from "@/components/ui/button"
import { FileImage, Zap, Shield, Clock, ArrowDown } from "lucide-react"
import { motion } from "framer-motion"

export function Hero() {
  const scrollToTools = () => {
    const toolsSection = document.getElementById("tools-section")
    toolsSection?.scrollIntoView({ behavior: "smooth" })
  }

  return (
    <section className="relative py-20 lg:py-32 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-accent/5">
        <motion.div
          className="absolute inset-0 opacity-30"
          animate={{
            background: [
              "radial-gradient(circle at 20% 50%, rgba(255, 165, 0, 0.1) 0%, transparent 50%)",
              "radial-gradient(circle at 80% 50%, rgba(255, 165, 0, 0.1) 0%, transparent 50%)",
              "radial-gradient(circle at 40% 50%, rgba(255, 165, 0, 0.1) 0%, transparent 50%)",
            ],
          }}
          transition={{ duration: 8, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
        />
      </div>

      <div className="container mx-auto px-4 relative">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-4xl mx-auto"
        >
          <motion.div
            className="flex justify-center mb-6"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.5, type: "spring", stiffness: 200 }}
          >
            <motion.div
              className="p-3 bg-primary/10 rounded-full"
              whileHover={{ scale: 1.1 }}
              animate={{ boxShadow: ["0 0 0 0 rgba(255, 165, 0, 0.4)", "0 0 0 20px rgba(255, 165, 0, 0)"] }}
              transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY }}
            >
              <FileImage className="h-12 w-12 text-primary" />
            </motion.div>
          </motion.div>

          <motion.h1
            className="text-4xl lg:text-6xl font-bold text-foreground mb-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            Professional Image & PDF
            <motion.span
              className="text-primary block"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              Conversion Tools
            </motion.span>
          </motion.h1>

          <motion.p
            className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto leading-relaxed"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            Convert, resize, crop, and merge your files with professional-grade tools. Fast, secure, and reliable
            processing for all your document needs.
          </motion.p>

          <motion.div
            className="flex flex-col sm:flex-row gap-4 justify-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button size="lg" className="text-lg px-8 py-3 shadow-lg" onClick={scrollToTools}>
                Start Converting
              </Button>
            </motion.div>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button variant="outline" size="lg" className="text-lg px-8 py-3 bg-transparent shadow-lg">
                View Features
              </Button>
            </motion.div>
          </motion.div>

          {/* Trust Indicators */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-2xl mx-auto">
            {[
              { icon: Zap, text: "Lightning Fast", delay: 0.2 },
              { icon: Shield, text: "Secure Processing", delay: 0.3 },
              { icon: Clock, text: "No Registration Required", delay: 0.4 },
            ].map(({ icon: Icon, text, delay }, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay }}
                whileHover={{ scale: 1.05 }}
                className="flex items-center justify-center space-x-2 text-muted-foreground cursor-default"
              >
                <Icon className="h-5 w-5 text-primary" />
                <span className="text-sm font-medium">{text}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <motion.div
          className="absolute bottom-8 left-1/2 transform -translate-x-1/2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
        >
          <motion.button
            onClick={scrollToTools}
            className="p-2 rounded-full bg-primary/10 hover:bg-primary/20 transition-colors"
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY }}
            whileHover={{ scale: 1.1 }}
          >
            <ArrowDown className="h-5 w-5 text-primary" />
          </motion.button>
        </motion.div>
      </div>
    </section>
  )
}
