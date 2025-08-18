"use client"

import { useState, useEffect } from "react"
import { storage, type FileRecord } from "@/lib/supabase/storage"
import { supabase } from "@/lib/supabase/client"
import type { User } from "@supabase/supabase-js"

export function useFileStorage() {
  const [user, setUser] = useState<User | null>(null)
  const [files, setFiles] = useState<FileRecord[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    // Get initial user
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user)
      if (user) {
        loadUserFiles(user.id)
      }
    })

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null)
      if (session?.user) {
        loadUserFiles(session.user.id)
      } else {
        setFiles([])
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  const loadUserFiles = async (userId: string) => {
    setLoading(true)
    try {
      const userFiles = await storage.getUserFiles(userId)
      setFiles(userFiles)
    } catch (error) {
      console.error("Error loading user files:", error)
    } finally {
      setLoading(false)
    }
  }

  const saveFile = async (file: File, conversionType: string): Promise<string | null> => {
    try {
      const result = await storage.uploadFile(file, conversionType, user?.id)
      if (result && user) {
        // Refresh user files
        await loadUserFiles(user.id)
        return result.url
      }
      return result?.url || null
    } catch (error) {
      console.error("Error saving file:", error)
      return null
    }
  }

  const deleteFile = async (fileId: string): Promise<boolean> => {
    try {
      const success = await storage.deleteFile(fileId, user?.id)
      if (success && user) {
        // Refresh user files
        await loadUserFiles(user.id)
      }
      return success
    } catch (error) {
      console.error("Error deleting file:", error)
      return false
    }
  }

  return {
    user,
    files,
    loading,
    saveFile,
    deleteFile,
    refreshFiles: user ? () => loadUserFiles(user.id) : () => {},
  }
}
