/**
 * Firebase Storage utilities for image uploads
 * Handles craft photo uploads with progress tracking
 */

import { ref, uploadBytesResumable, getDownloadURL, deleteObject } from 'firebase/storage';
import { storage } from './firebase';
import { UploadProgress } from '@/types';

export const uploadCraftImage = async (
  file: File,
  artisanId: string,
  onProgress?: (progress: UploadProgress) => void
): Promise<{ url: string; path: string }> => {
  const timestamp = Date.now();
  const fileName = `${timestamp}_${file.name}`;
  const imagePath = `crafts/${artisanId}/${fileName}`;
  const storageRef = ref(storage, imagePath);

  return new Promise((resolve, reject) => {
    const uploadTask = uploadBytesResumable(storageRef, file);

    uploadTask.on(
      'state_changed',
      (snapshot) => {
        const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        onProgress?.({
          file,
          progress,
          status: 'uploading',
        });
      },
      (error) => {
        onProgress?.({
          file,
          progress: 0,
          status: 'error',
          error: error.message,
        });
        reject(error);
      },
      async () => {
        try {
          const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
          onProgress?.({
            file,
            progress: 100,
            status: 'complete',
          });
          resolve({ url: downloadURL, path: imagePath });
        } catch (error) {
          onProgress?.({
            file,
            progress: 0,
            status: 'error',
            error: error instanceof Error ? error.message : 'Upload failed',
          });
          reject(error);
        }
      }
    );
  });
};

export const deleteCraftImage = async (imagePath: string): Promise<void> => {
  try {
    const imageRef = ref(storage, imagePath);
    await deleteObject(imageRef);
  } catch (error) {
    console.error('Error deleting image:', error);
    throw error;
  }
};
