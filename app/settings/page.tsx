"use client"

import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { User, Shield, Trash2, Download, Bell } from "lucide-react"
import { useRouter } from "next/navigation"
import type { User as SupabaseUser } from "@supabase/supabase-js"
import { formatDistanceToNow } from "date-fns"
import { PageHeader } from "@/components/page-header"

export default function SettingsPage() {
  const [user, setUser] = useState<SupabaseUser | null>(null)
  const [loading, setLoading] = useState(true)
  const [emailNotifications, setEmailNotifications] = useState(true)
  const [autoDelete, setAutoDelete] = useState(true)
  const [storageUsed, setStorageUsed] = useState(0)
  const [totalFiles, setTotalFiles] = useState(0)
  const router = useRouter()

  useEffect(() => {
    const checkUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) {
        router.push("/")
        return
      }
      setUser(user)
      await loadUserStats(user.id)
      setLoading(false)
    }

    checkUser()
  }, [router])

  const loadUserStats = async (userId: string) => {
    try {
      const { data, error } = await supabase.from("files").select("file_size").eq("user_id", userId)

      if (error) throw error

      const files = data || []
      setTotalFiles(files.length)
      setStorageUsed(files.reduce((acc, file) => acc + file.file_size, 0))
    } catch (error) {
      console.error("Error loading user stats:", error)
    }
  }

  const deleteAllFiles = async () => {
    if (!user || !confirm("Are you sure you want to delete all your files? This action cannot be undone.")) {
      return
    }

    try {
      // Get all user files
      const { data: files } = await supabase.from("files").select("storage_path").eq("user_id", user.id)

      if (files && files.length > 0) {
        // Delete from storage
        const paths = files.map((f) => f.storage_path)
        await supabase.storage.from("converted-files").remove(paths)
      }

      // Delete from database
      await supabase.from("files").delete().eq("user_id", user.id)

      // Refresh stats
      await loadUserStats(user.id)
    } catch (error) {
      console.error("Error deleting files:", error)
    }
  }

  const exportData = async () => {
    if (!user) return

    try {
      const { data, error } = await supabase.from("files").select("*").eq("user_id", user.id)

      if (error) throw error

      const exportData = {
        user: {
          email: user.email,
          created_at: user.created_at,
        },
        files: data,
        exported_at: new Date().toISOString(),
      }

      const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" })
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `conversion-data-${new Date().toISOString().split("T")[0]}.json`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } catch (error) {
      console.error("Error exporting data:", error)
    }
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes"
    const k = 1024
    const sizes = ["Bytes", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <PageHeader title="Settings" description="Manage your account and preferences" backHref="/dashboard" />
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <PageHeader title="Settings" description="Manage your account and preferences" backHref="/dashboard" />
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="space-y-6">
          {/* Account Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Account Information
              </CardTitle>
              <CardDescription>Your account details and status</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input id="email" value={user?.email || ""} disabled />
                </div>
                <div className="space-y-2">
                  <Label>Account Status</Label>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="bg-green-100 text-green-800">
                      <Shield className="h-3 w-3 mr-1" />
                      Verified
                    </Badge>
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Member Since</Label>
                <p className="text-sm text-muted-foreground">
                  {user?.created_at ? formatDistanceToNow(new Date(user.created_at), { addSuffix: true }) : "Unknown"}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Usage Statistics */}
          <Card>
            <CardHeader>
              <CardTitle>Usage Statistics</CardTitle>
              <CardDescription>Your conversion activity and storage usage</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Total Files Converted</Label>
                  <p className="text-2xl font-bold">{totalFiles}</p>
                </div>
                <div className="space-y-2">
                  <Label>Storage Used</Label>
                  <p className="text-2xl font-bold">{formatFileSize(storageUsed)}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Preferences */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                Preferences
              </CardTitle>
              <CardDescription>Customize your experience</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Email Notifications</Label>
                  <p className="text-sm text-muted-foreground">
                    Receive notifications about conversion status and updates
                  </p>
                </div>
                <Switch checked={emailNotifications} onCheckedChange={setEmailNotifications} />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Auto-delete Files</Label>
                  <p className="text-sm text-muted-foreground">Automatically delete files after 15 days</p>
                </div>
                <Switch checked={autoDelete} onCheckedChange={setAutoDelete} />
              </div>
            </CardContent>
          </Card>

          {/* Data Management */}
          <Card>
            <CardHeader>
              <CardTitle>Data Management</CardTitle>
              <CardDescription>Export or delete your data</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-4">
                <Button variant="outline" onClick={exportData} className="flex items-center gap-2 bg-transparent">
                  <Download className="h-4 w-4" />
                  Export My Data
                </Button>
                <Button variant="destructive" onClick={deleteAllFiles} className="flex items-center gap-2">
                  <Trash2 className="h-4 w-4" />
                  Delete All Files
                </Button>
              </div>
              <p className="text-sm text-muted-foreground">
                Export includes your conversion history and file metadata. Deleted files cannot be recovered.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
