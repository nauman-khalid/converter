import { supabase } from "./client"

export interface FileRecord {
  id: string
  user_id?: string
  original_name: string
  file_type: string
  file_size: number
  storage_path: string
  conversion_type: string
  created_at: string
  expires_at: string
}

export class SupabaseStorage {
  private static instance: SupabaseStorage

  static getInstance(): SupabaseStorage {
    if (!SupabaseStorage.instance) {
      SupabaseStorage.instance = new SupabaseStorage()
    }
    return SupabaseStorage.instance
  }

  async uploadFile(
    file: File,
    conversionType: string,
    userId?: string,
  ): Promise<{ url: string; record: FileRecord } | null> {
    try {
      const fileName = `${Date.now()}-${file.name}`
      const filePath = `${conversionType}/${fileName}`

      // Upload file to storage
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from("converted-files")
        .upload(filePath, file)

      if (uploadError) {
        console.error("Upload error:", uploadError)
        return null
      }

      // Get public URL
      const {
        data: { publicUrl },
      } = supabase.storage.from("converted-files").getPublicUrl(filePath)

      // Create file record in database
      const fileRecord = {
        user_id: userId || null,
        original_name: file.name,
        file_type: file.type,
        file_size: file.size,
        storage_path: filePath,
        conversion_type: conversionType,
      }

      const { data: recordData, error: recordError } = await supabase.from("files").insert(fileRecord).select().single()

      if (recordError) {
        console.error("Record error:", recordError)
        // Clean up uploaded file if record creation fails
        await supabase.storage.from("converted-files").remove([filePath])
        return null
      }

      return {
        url: publicUrl,
        record: recordData,
      }
    } catch (error) {
      console.error("Storage upload error:", error)
      return null
    }
  }

  async getUserFiles(userId: string): Promise<FileRecord[]> {
    try {
      const { data, error } = await supabase
        .from("files")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })

      if (error) {
        console.error("Get user files error:", error)
        return []
      }

      return data || []
    } catch (error) {
      console.error("Get user files error:", error)
      return []
    }
  }

  async deleteFile(fileId: string, userId?: string): Promise<boolean> {
    try {
      // Get file record first
      const { data: fileRecord, error: fetchError } = await supabase
        .from("files")
        .select("storage_path, user_id")
        .eq("id", fileId)
        .single()

      if (fetchError || !fileRecord) {
        console.error("File not found:", fetchError)
        return false
      }

      // Check ownership if userId provided
      if (userId && fileRecord.user_id !== userId) {
        console.error("Unauthorized file deletion attempt")
        return false
      }

      // Delete from storage
      const { error: storageError } = await supabase.storage.from("converted-files").remove([fileRecord.storage_path])

      if (storageError) {
        console.error("Storage deletion error:", storageError)
      }

      // Delete record from database
      const { error: recordError } = await supabase.from("files").delete().eq("id", fileId)

      if (recordError) {
        console.error("Record deletion error:", recordError)
        return false
      }

      return true
    } catch (error) {
      console.error("Delete file error:", error)
      return false
    }
  }

  async cleanupExpiredFiles(): Promise<void> {
    try {
      // Get expired files
      const { data: expiredFiles, error: fetchError } = await supabase
        .from("files")
        .select("id, storage_path")
        .lt("expires_at", new Date().toISOString())

      if (fetchError || !expiredFiles?.length) {
        return
      }

      // Delete from storage
      const storagePaths = expiredFiles.map((file) => file.storage_path)
      await supabase.storage.from("converted-files").remove(storagePaths)

      // Delete records
      const fileIds = expiredFiles.map((file) => file.id)
      await supabase.from("files").delete().in("id", fileIds)

      console.log(`Cleaned up ${expiredFiles.length} expired files`)
    } catch (error) {
      console.error("Cleanup error:", error)
    }
  }
}

export const storage = SupabaseStorage.getInstance()
