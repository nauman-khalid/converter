"use client"

import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ImageIcon, Download, Trash2, Calendar, Clock } from "lucide-react"
import { useRouter } from "next/navigation"
import type { User } from "@supabase/supabase-js"
import { formatDistanceToNow } from "date-fns"
import { PageHeader } from "@/components/page-header"

interface FileRecord {
  id: string
  original_name: string
  file_type: string
  file_size: number
  conversion_type: string
  created_at: string
  expires_at: string
  storage_path: string
}

export default function DashboardPage() {
  const [user, setUser] = useState<User | null>(null)
  const [files, setFiles] = useState<FileRecord[]>([])
  const [loading, setLoading] = useState(true)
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
      await loadFiles(user.id)
    }

    checkUser()
  }, [router])

  const loadFiles = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from("files")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(10)

      if (error) {
        // Handle case where table doesn't exist yet
        if (error.message.includes("does not exist") || error.message.includes("schema cache")) {
          console.log("[v0] Database tables not created yet, showing empty state")
          setFiles([])
          return
        }
        throw error
      }
      setFiles(data || [])
    } catch (error) {
      console.error("Error loading files:", error)
      setFiles([])
    } finally {
      setLoading(false)
    }
  }

  const deleteFile = async (fileId: string, storagePath: string) => {
    try {
      // Delete from storage
      await supabase.storage.from("converted-files").remove([storagePath])

      // Delete from database
      const { error } = await supabase.from("files").delete().eq("id", fileId)

      if (error && !error.message.includes("does not exist")) {
        throw error
      }

      // Refresh the list
      if (user) {
        await loadFiles(user.id)
      }
    } catch (error) {
      console.error("Error deleting file:", error)
    }
  }

  const downloadFile = async (storagePath: string, fileName: string) => {
    try {
      const { data, error } = await supabase.storage.from("converted-files").download(storagePath)

      if (error) throw error

      const url = URL.createObjectURL(data)
      const a = document.createElement("a")
      a.href = url
      a.download = fileName
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } catch (error) {
      console.error("Error downloading file:", error)
    }
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes"
    const k = 1024
    const sizes = ["Bytes", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
  }

  const getFileIcon = (fileType: string) => {
    if (fileType.startsWith("image/")) return <ImageIcon className="h-4 w-4" />
    return <ImageIcon className="h-4 w-4" />
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <PageHeader title="Dashboard" description="Your conversion activity and file history" backHref="/" />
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
      <PageHeader
        title="Dashboard"
        description={`Welcome back, ${user?.email?.split("@")[0]}! Here's your conversion activity.`}
        backHref="/"
      />
      <div className="container mx-auto px-4 py-8">
        <div className="grid gap-6 md:grid-cols-3 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Conversions</CardTitle>
              <ImageIcon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{files.length}</div>
              <p className="text-xs text-muted-foreground">Files converted</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Storage Used</CardTitle>
              <Download className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatFileSize(files.reduce((acc, file) => acc + file.file_size, 0))}
              </div>
              <p className="text-xs text-muted-foreground">Total file size</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Recent Activity</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {files.length > 0
                  ? formatDistanceToNow(new Date(files[0].created_at), { addSuffix: true })
                  : "No activity"}
              </div>
              <p className="text-xs text-muted-foreground">Last conversion</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Recent Conversions</CardTitle>
            <CardDescription>Your latest file conversions and downloads</CardDescription>
          </CardHeader>
          <CardContent>
            {files.length === 0 ? (
              <div className="text-center py-8">
                <ImageIcon className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">No conversions yet</h3>
                <p className="text-muted-foreground mb-4">Start converting files to see your history here.</p>
                <Button onClick={() => router.push("/")}>Start Converting</Button>
              </div>
            ) : (
              <div className="space-y-4">
                {files.map((file) => (
                  <div key={file.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-3">
                      {getFileIcon(file.file_type)}
                      <div>
                        <p className="font-medium">{file.original_name}</p>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Badge variant="secondary">{file.conversion_type}</Badge>
                          <span>{formatFileSize(file.file_size)}</span>
                          <Calendar className="h-3 w-3" />
                          <span>{formatDistanceToNow(new Date(file.created_at), { addSuffix: true })}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => downloadFile(file.storage_path, file.original_name)}
                      >
                        <Download className="h-4 w-4" />
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => deleteFile(file.id, file.storage_path)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
