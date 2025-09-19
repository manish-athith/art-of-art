/**
 * TypeScript types for upload functionality
 * Defines interfaces for craft uploads and related data structures
 */

export interface CraftUploadData {
  file: File
  title: string
  description: string | null
  ownerId: string
}

export interface CraftDocument {
  id?: string
  ownerId: string
  title: string
  imageUrl: string
  storagePath: string
  createdAt: any // Firestore serverTimestamp
  status: 'processing' | 'completed' | 'failed'
  description: string | null
  tags: string[]
}

export interface UploadProgress {
  bytesTransferred: number
  totalBytes: number
  percentage: number
}

export interface UploadError {
  code: string
  message: string
  details?: any
}
