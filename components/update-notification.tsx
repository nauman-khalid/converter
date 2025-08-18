"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { UpdateManager, type VersionInfo, type LibraryVersion } from "@/lib/updateManager"
import { RefreshCw, Download, X, CheckCircle, AlertCircle } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"

export function UpdateNotification() {
  const [isVisible, setIsVisible] = useState(false)
  const [isChecking, setIsChecking] = useState(false)
  const [appVersion, setAppVersion] = useState<VersionInfo | null>(null)
  const [libraries, setLibraries] = useState<LibraryVersion[]>([])
  const [systemStatus, setSystemStatus] = useState(UpdateManager.getSystemStatus())

  useEffect(() => {
    // Initialize update system
    UpdateManager.initialize()

    // Check for updates on mount
    checkForUpdates()

    // Set up periodic status updates
    const interval = setInterval(() => {
      setSystemStatus(UpdateManager.getSystemStatus())
    }, 60000) // Update every minute

    return () => clearInterval(interval)
  }, [])

  const checkForUpdates = async () => {
    setIsChecking(true)
    try {
      const { app, libraries: libs } = await UpdateManager.forceUpdateCheck()
      setAppVersion(app)
      setLibraries(libs)

      // Show notification if updates are available
      if (app.updateAvailable || libs.some((lib) => lib.updateAvailable)) {
        setIsVisible(true)
      }
    } catch (error) {
      console.error("Failed to check for updates:", error)
    } finally {
      setIsChecking(false)
    }
  }

  const handleUpdateLibraries = async () => {
    setIsChecking(true)
    try {
      await UpdateManager.updatePdfJsWorker()
      // Refresh the page to apply updates
      window.location.reload()
    } catch (error) {
      console.error("Failed to update libraries:", error)
    } finally {
      setIsChecking(false)
    }
  }

  const hasUpdates = appVersion?.updateAvailable || libraries.some((lib) => lib.updateAvailable)

  return (
    <>
      {/* Update Status Indicator */}
      <div className="fixed bottom-4 right-4 z-50">
        <Button
          variant="outline"
          size="sm"
          onClick={checkForUpdates}
          disabled={isChecking}
          className="flex items-center space-x-2 bg-background/95 backdrop-blur"
        >
          <RefreshCw className={`h-4 w-4 ${isChecking ? "animate-spin" : ""}`} />
          <span className="hidden sm:inline">
            {isChecking ? "Checking..." : hasUpdates ? "Updates Available" : "Up to Date"}
          </span>
          {systemStatus.updatesAvailable > 0 && (
            <Badge variant="destructive" className="ml-1">
              {systemStatus.updatesAvailable}
            </Badge>
          )}
        </Button>
      </div>

      {/* Update Notification Modal */}
      <AnimatePresence>
        {isVisible && hasUpdates && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-md"
            >
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Download className="h-5 w-5 text-primary" />
                      <CardTitle>Updates Available</CardTitle>
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => setIsVisible(false)}>
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                  <CardDescription>New features and improvements are ready to install</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* App Updates */}
                  {appVersion?.updateAvailable && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-medium">ConvertPro App</span>
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline">{appVersion.current}</Badge>
                          <span>→</span>
                          <Badge variant="default">{appVersion.latest}</Badge>
                        </div>
                      </div>
                      {appVersion.releaseNotes && (
                        <p className="text-sm text-muted-foreground">{appVersion.releaseNotes}</p>
                      )}
                    </div>
                  )}

                  {/* Library Updates */}
                  {libraries.filter((lib) => lib.updateAvailable).length > 0 && (
                    <div className="space-y-2">
                      <h4 className="font-medium">Library Updates</h4>
                      {libraries
                        .filter((lib) => lib.updateAvailable)
                        .map((lib) => (
                          <div key={lib.name} className="flex items-center justify-between text-sm">
                            <span>{lib.name}</span>
                            <div className="flex items-center space-x-2">
                              <Badge variant="outline" className="text-xs">
                                {lib.current}
                              </Badge>
                              <span>→</span>
                              <Badge variant="default" className="text-xs">
                                {lib.latest}
                              </Badge>
                            </div>
                          </div>
                        ))}
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex flex-col sm:flex-row gap-2 pt-4">
                    <Button onClick={handleUpdateLibraries} disabled={isChecking} className="flex-1">
                      {isChecking ? (
                        <>
                          <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                          Updating...
                        </>
                      ) : (
                        <>
                          <Download className="h-4 w-4 mr-2" />
                          Update Now
                        </>
                      )}
                    </Button>
                    <Button variant="outline" onClick={() => setIsVisible(false)}>
                      Later
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* System Status Display */}
      <div className="fixed bottom-4 left-4 z-40">
        <Card className="w-64 bg-background/95 backdrop-blur">
          <CardContent className="p-3">
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">App Version</span>
                <span className="font-mono">{systemStatus.appVersion}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Libraries</span>
                <div className="flex items-center space-x-1">
                  <span className="font-mono">{systemStatus.librariesCount}</span>
                  {systemStatus.updatesAvailable > 0 ? (
                    <AlertCircle className="h-3 w-3 text-amber-500" />
                  ) : (
                    <CheckCircle className="h-3 w-3 text-green-500" />
                  )}
                </div>
              </div>
              {systemStatus.lastUpdateCheck && (
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Last Check</span>
                  <span className="font-mono">{new Date(systemStatus.lastUpdateCheck).toLocaleTimeString()}</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  )
}
