export interface VersionInfo {
  current: string
  latest: string
  updateAvailable: boolean
  releaseNotes?: string
  critical?: boolean
}

export interface LibraryVersion {
  name: string
  current: string
  latest: string
  cdnUrl: string
  updateAvailable: boolean
  lastChecked: string
}

export class UpdateManager {
  private static readonly VERSION_CHECK_INTERVAL = 24 * 60 * 60 * 1000 // 24 hours
  private static readonly STORAGE_KEY = "convertpro_versions"
  private static readonly APP_VERSION = "1.0.0"

  // Library versions to monitor
  private static readonly MONITORED_LIBRARIES = [
    {
      name: "pdf.js",
      current: "5.4.54",
      checkUrl: "https://api.github.com/repos/mozilla/pdf.js/releases/latest",
      cdnPattern: "https://cdn.jsdelivr.net/npm/pdfjs-dist@{version}/build/pdf.worker.mjs",
    },
    {
      name: "pdf-lib",
      current: "1.17.1",
      checkUrl: "https://api.github.com/repos/Hopding/pdf-lib/releases/latest",
      cdnPattern: "https://cdn.jsdelivr.net/npm/pdf-lib@{version}/dist/pdf-lib.min.js",
    },
  ]

  // Check for application updates
  static async checkForUpdates(): Promise<VersionInfo> {
    try {
      const lastCheck = localStorage.getItem("last_update_check")
      const now = Date.now()

      // Skip if checked recently (unless forced)
      if (lastCheck && now - Number.parseInt(lastCheck) < this.VERSION_CHECK_INTERVAL) {
        const cached = localStorage.getItem("cached_version_info")
        if (cached) {
          return JSON.parse(cached)
        }
      }

      // In a real application, this would check your deployment API
      // For demo purposes, we'll simulate version checking
      const versionInfo: VersionInfo = {
        current: this.APP_VERSION,
        latest: this.APP_VERSION,
        updateAvailable: false,
        releaseNotes: "Current version is up to date",
      }

      localStorage.setItem("last_update_check", now.toString())
      localStorage.setItem("cached_version_info", JSON.stringify(versionInfo))

      return versionInfo
    } catch (error) {
      console.error("Failed to check for updates:", error)
      return {
        current: this.APP_VERSION,
        latest: this.APP_VERSION,
        updateAvailable: false,
      }
    }
  }

  // Check for library updates
  static async checkLibraryUpdates(): Promise<LibraryVersion[]> {
    const results: LibraryVersion[] = []

    for (const lib of this.MONITORED_LIBRARIES) {
      try {
        const response = await fetch(lib.checkUrl)
        const data = await response.json()
        const latestVersion = data.tag_name?.replace("v", "") || lib.current

        const libraryVersion: LibraryVersion = {
          name: lib.name,
          current: lib.current,
          latest: latestVersion,
          cdnUrl: lib.cdnPattern.replace("{version}", latestVersion),
          updateAvailable: this.compareVersions(latestVersion, lib.current) > 0,
          lastChecked: new Date().toISOString(),
        }

        results.push(libraryVersion)
      } catch (error) {
        console.error(`Failed to check updates for ${lib.name}:`, error)
        results.push({
          name: lib.name,
          current: lib.current,
          latest: lib.current,
          cdnUrl: lib.cdnPattern.replace("{version}", lib.current),
          updateAvailable: false,
          lastChecked: new Date().toISOString(),
        })
      }
    }

    // Cache results
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(results))
    return results
  }

  // Compare version strings (semantic versioning)
  private static compareVersions(a: string, b: string): number {
    const aParts = a.split(".").map(Number)
    const bParts = b.split(".").map(Number)
    const maxLength = Math.max(aParts.length, bParts.length)

    for (let i = 0; i < maxLength; i++) {
      const aPart = aParts[i] || 0
      const bPart = bParts[i] || 0

      if (aPart > bPart) return 1
      if (aPart < bPart) return -1
    }

    return 0
  }

  // Auto-update PDF.js worker
  static async updatePdfJsWorker(): Promise<boolean> {
    try {
      const libraries = await this.checkLibraryUpdates()
      const pdfJs = libraries.find((lib) => lib.name === "pdf.js")

      if (pdfJs && pdfJs.updateAvailable) {
        // Update PDF.js worker URL
        const { default: pdfjsLib } = await import("pdfjs-dist")
        pdfjsLib.GlobalWorkerOptions.workerSrc = pdfJs.cdnUrl

        // Update stored version
        const updatedLibraries = libraries.map((lib) =>
          lib.name === "pdf.js" ? { ...lib, current: lib.latest, updateAvailable: false } : lib,
        )
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(updatedLibraries))

        console.log(`PDF.js updated to version ${pdfJs.latest}`)
        return true
      }

      return false
    } catch (error) {
      console.error("Failed to update PDF.js worker:", error)
      return false
    }
  }

  // Get cached library versions
  static getCachedLibraryVersions(): LibraryVersion[] {
    try {
      const cached = localStorage.getItem(this.STORAGE_KEY)
      return cached ? JSON.parse(cached) : []
    } catch {
      return []
    }
  }

  // Initialize auto-update system
  static async initialize(): Promise<void> {
    try {
      // Check for updates on initialization
      await this.checkForUpdates()
      await this.checkLibraryUpdates()

      // Auto-update critical libraries
      await this.updatePdfJsWorker()

      // Set up periodic checks
      setInterval(async () => {
        await this.checkForUpdates()
        await this.checkLibraryUpdates()
        await this.updatePdfJsWorker()
      }, this.VERSION_CHECK_INTERVAL)

      console.log("Auto-update system initialized")
    } catch (error) {
      console.error("Failed to initialize auto-update system:", error)
    }
  }

  // Force update check
  static async forceUpdateCheck(): Promise<{
    app: VersionInfo
    libraries: LibraryVersion[]
  }> {
    // Clear cache to force fresh check
    localStorage.removeItem("last_update_check")
    localStorage.removeItem("cached_version_info")

    const [app, libraries] = await Promise.all([this.checkForUpdates(), this.checkLibraryUpdates()])

    return { app, libraries }
  }

  // Get system status
  static getSystemStatus(): {
    appVersion: string
    lastUpdateCheck: string | null
    librariesCount: number
    updatesAvailable: number
  } {
    const cached = this.getCachedLibraryVersions()
    const lastCheck = localStorage.getItem("last_update_check")

    return {
      appVersion: this.APP_VERSION,
      lastUpdateCheck: lastCheck ? new Date(Number.parseInt(lastCheck)).toISOString() : null,
      librariesCount: cached.length,
      updatesAvailable: cached.filter((lib) => lib.updateAvailable).length,
    }
  }
}
