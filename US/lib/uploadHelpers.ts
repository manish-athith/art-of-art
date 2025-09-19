/**
 * Helper functions for file upload and document creation
 * Provides testable functions for Firebase Storage and Firestore operations
 */

import { db, storage } from '@/lib/firebaseClient'
import {
  addDoc,
  collection,
  DocumentReference,
  serverTimestamp
} from 'firebase/firestore'
import {
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytesResumable,
  UploadTaskSnapshot
} from 'firebase/storage'

export interface CraftUploadData {
  file: File
  title: string
  description: string | null
  ownerId: string
}

export interface CraftDocument {
  ownerId: string
  title: string
  imageUrl: string
  storagePath: string
  createdAt: any // serverTimestamp()
  status: 'processing' | 'completed' | 'failed'
  description: string | null
  tags: string[]
}

/**
 * Uploads an image file to Firebase Storage and creates a Firestore document
 * @param uploadData - The craft upload data including file and metadata
 * @param onProgress - Optional callback for upload progress updates
 * @returns Promise<string> - The ID of the created Firestore document
 */
export async function uploadImageAndCreateDoc(
  uploadData: CraftUploadData,
  onProgress?: (progress: number) => void
): Promise<string> {
  const { file, title, description, ownerId } = uploadData

  // Generate unique filename with timestamp
  const timestamp = Date.now()
  const filename = `${timestamp}_${file.name.replace(/\s+/g, '_')}`
  // Ensure storagePath has no leading slash
  const storagePath = `crafts/${ownerId}/${filename}`

  let uploadTask: any = null

  try {
    // Create storage reference
    const storageRef = ref(storage, storagePath)

    // Upload file with progress tracking
    uploadTask = uploadBytesResumable(storageRef, file)
    
    // Set up progress listener
    uploadTask.on('state_changed', 
      (snapshot: UploadTaskSnapshot) => {
        const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100
        onProgress?.(progress)
      },
      (error) => {
        console.error('Upload error:', error)
        throw new Error(`Upload failed: ${error.message}`)
      }
    )

    // Wait for upload to complete
    await uploadTask

    // Get download URL
    const downloadURL = await getDownloadURL(uploadTask.snapshot.ref)

    // Create Firestore document
    const craftDoc: Omit<CraftDocument, 'id'> = {
      ownerId,
      title,
      imageUrl: downloadURL,
      storagePath, // No leading slash
      createdAt: serverTimestamp(),
      status: 'processing',
      description: null, // Will be updated by Cloud Function
      tags: [] // Will be populated by Cloud Function
    }

    // Add document to Firestore
    const docRef: DocumentReference = await addDoc(collection(db, 'crafts'), craftDoc)

    // Update the document with its own ID (optional field)
    await docRef.update({
      id: docRef.id
    })

    console.log('Craft uploaded successfully:', {
      craftId: docRef.id,
      storagePath,
      downloadURL
    })

    return docRef.id

  } catch (error) {
    console.error('Error in uploadImageAndCreateDoc:', error)
    
    // If Firestore write failed but Storage upload succeeded, clean up Storage
    if (uploadTask && uploadTask.snapshot?.state === 'success') {
      try {
        console.log('Cleaning up partially uploaded file from Storage...')
        const storageRef = ref(storage, storagePath)
        await deleteObject(storageRef)
        console.log('Storage cleanup completed')
      } catch (cleanupError) {
        console.error('Failed to cleanup Storage object:', cleanupError)
      }
    }
    
    throw error
  }
}

/**
 * Helper function to validate file before upload
 * @param file - The file to validate
 * @returns Object with validation result and error message
 */
export function validateFile(file: File): { isValid: boolean; error?: string } {
  // Check file type
  if (!file.type.startsWith('image/')) {
    return { isValid: false, error: 'File must be an image' }
  }

  // Check file size (10MB max)
  const maxSize = 10 * 1024 * 1024 // 10MB in bytes
  if (file.size > maxSize) {
    return { isValid: false, error: 'File size must be less than 10MB' }
  }

  // Check file name length
  if (file.name.length > 255) {
    return { isValid: false, error: 'File name is too long' }
  }

  return { isValid: true }
}

/**
 * Helper function to generate storage path
 * @param ownerId - The user ID who owns the craft
 * @param filename - The original filename
 * @returns The storage path for the file
 */
export function generateStoragePath(ownerId: string, filename: string): string {
  const timestamp = Date.now()
  const sanitizedFilename = filename.replace(/\s+/g, '_')
  return `crafts/${ownerId}/${timestamp}_${sanitizedFilename}`
}

/**
 * Delete an image from Firebase Storage
 * @param storagePath - The storage path of the image to delete
 */
export async function deleteCraftImage(storagePath: string): Promise<void> {
  try {
    const storageRef = ref(storage, storagePath)
    await deleteObject(storageRef)
    console.log(`Successfully deleted image: ${storagePath}`)
  } catch (error) {
    console.error(`Error deleting image ${storagePath}:`, error)
    throw error
  }
}

// TODO: Add additional helper functions:
// - updateCraftDocument(craftId: string, updates: Partial<CraftDocument>) - Update Firestore doc
// - getCraftById(craftId: string) - Fetch craft document
// - listUserCrafts(ownerId: string) - Get all crafts for a user
// - retryFailedUpload(craftId: string) - Retry failed uploads
