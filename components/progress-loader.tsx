"use client"

import { Progress } from "@/components/ui/progress"
import { Card, CardContent } from "@/components/ui/card"
import { Loader2, CheckCircle, XCircle } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"

export interface ProgressLoaderProps {
  isVisible: boolean
  progress: number
  status: "processing" | "completed" | "error"
  message?: string
  fileName?: string
}

export function ProgressLoader({
  isVisible,
  progress,
  status,
  message = "Processing...",
  fileName,
}: ProgressLoaderProps) {
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        >
          <motion.div initial={{ y: 20 }} animate={{ y: 0 }} transition={{ duration: 0.3, delay: 0.1 }}>
            <Card className="w-full max-w-md shadow-2xl">
              <CardContent className="p-6">
                <div className="flex items-center space-x-3 mb-4">
                  {status === "processing" && (
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
                    >
                      <Loader2 className="h-6 w-6 text-primary" />
                    </motion.div>
                  )}
                  {status === "completed" && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", stiffness: 200 }}
                    >
                      <CheckCircle className="h-6 w-6 text-green-500" />
                    </motion.div>
                  )}
                  {status === "error" && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", stiffness: 200 }}
                    >
                      <XCircle className="h-6 w-6 text-destructive" />
                    </motion.div>
                  )}

                  <div className="flex-1">
                    <h3 className="font-semibold text-foreground">
                      {status === "processing" && "Processing File"}
                      {status === "completed" && "Conversion Complete"}
                      {status === "error" && "Conversion Failed"}
                    </h3>
                    {fileName && <p className="text-sm text-muted-foreground truncate">{fileName}</p>}
                  </div>
                </div>

                {status === "processing" && (
                  <div className="space-y-3">
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
                      <Progress value={progress} className="w-full" />
                    </motion.div>
                    <div className="flex justify-between text-sm text-muted-foreground">
                      <motion.span
                        key={message}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.3 }}
                      >
                        {message}
                      </motion.span>
                      <motion.span
                        key={progress}
                        initial={{ opacity: 0, x: 10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.3 }}
                      >
                        {Math.round(progress)}%
                      </motion.span>
                    </div>
                  </div>
                )}

                {status === "completed" && (
                  <motion.p
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="text-sm text-muted-foreground"
                  >
                    Your file has been processed successfully!
                  </motion.p>
                )}

                {status === "error" && (
                  <motion.p
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="text-sm text-destructive"
                  >
                    {message || "An error occurred during processing. Please try again."}
                  </motion.p>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
