/**
 * Unit tests for uploadHelpers module
 * Tests Firebase Storage and Firestore integration with mocks
 */

import { db, storage } from '@/lib/firebaseClient';
import {
    deleteCraftImage,
    generateStoragePath,
    uploadImageAndCreateDoc,
    validateFile,
} from '@/lib/uploadHelpers';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { deleteObject, getDownloadURL, ref, uploadBytesResumable } from 'firebase/storage';

// Mock Firebase modules
jest.mock('firebase/storage');
jest.mock('firebase/firestore');
jest.mock('@/lib/firebaseClient', () => ({
  db: {},
  storage: {},
}));

const mockRef = ref as jest.MockedFunction<typeof ref>;
const mockUploadBytesResumable = uploadBytesResumable as jest.MockedFunction<typeof uploadBytesResumable>;
const mockGetDownloadURL = getDownloadURL as jest.MockedFunction<typeof getDownloadURL>;
const mockDeleteObject = deleteObject as jest.MockedFunction<typeof deleteObject>;
const mockCollection = collection as jest.MockedFunction<typeof collection>;
const mockAddDoc = addDoc as jest.MockedFunction<typeof addDoc>;
const mockServerTimestamp = serverTimestamp as jest.MockedFunction<typeof serverTimestamp>;

describe('uploadHelpers', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('uploadImageAndCreateDoc', () => {
    const mockFile = new File(['test content'], 'test-image.jpg', { type: 'image/jpeg' });
    const mockUploadData = {
      file: mockFile,
      title: 'Test Craft',
      description: 'Test description',
      ownerId: 'user123',
    };

    const mockStorageRef = { path: 'crafts/user123/1234567890_test-image.jpg' };
    const mockDocRef = { id: 'craft123' };
    const mockDownloadURL = 'https://firebasestorage.googleapis.com/test-image.jpg';

    beforeEach(() => {
      mockRef.mockReturnValue(mockStorageRef as any);
      mockServerTimestamp.mockReturnValue('mock-timestamp' as any);
      mockAddDoc.mockResolvedValue(mockDocRef as any);
      mockGetDownloadURL.mockResolvedValue(mockDownloadURL);
    });

    it('should upload file and create document successfully', async () => {
      // Mock successful upload
      const mockUploadTask = {
        on: jest.fn((event, onProgress, onError, onComplete) => {
          if (event === 'state_changed') {
            // Simulate progress
            onProgress({ bytesTransferred: 50, totalBytes: 100 });
            // Simulate completion
            onComplete();
          }
        }),
        snapshot: { ref: mockStorageRef },
      };
      mockUploadBytesResumable.mockReturnValue(mockUploadTask as any);

      const onProgress = jest.fn();
      const result = await uploadImageAndCreateDoc(mockUploadData, onProgress);

      expect(result).toBe('craft123');
      expect(mockRef).toHaveBeenCalledWith(storage, 'crafts/user123/1234567890_test-image.jpg');
      expect(mockUploadBytesResumable).toHaveBeenCalledWith(mockStorageRef, mockFile);
      expect(mockGetDownloadURL).toHaveBeenCalledWith(mockStorageRef);
      expect(mockAddDoc).toHaveBeenCalledWith(collection(db, 'crafts'), {
        ownerId: 'user123',
        title: 'Test Craft',
        imageUrl: mockDownloadURL,
        storagePath: 'crafts/user123/1234567890_test-image.jpg',
        createdAt: 'mock-timestamp',
        status: 'processing',
        description: null,
        tags: [],
      });
      expect(onProgress).toHaveBeenCalledWith(50);
    });

    it('should handle upload progress correctly', async () => {
      const mockUploadTask = {
        on: jest.fn((event, onProgress) => {
          if (event === 'state_changed') {
            onProgress({ bytesTransferred: 25, totalBytes: 100 });
            onProgress({ bytesTransferred: 50, totalBytes: 100 });
            onProgress({ bytesTransferred: 100, totalBytes: 100 });
          }
        }),
        snapshot: { ref: mockStorageRef },
      };
      mockUploadBytesResumable.mockReturnValue(mockUploadTask as any);

      const onProgress = jest.fn();
      await uploadImageAndCreateDoc(mockUploadData, onProgress);

      expect(onProgress).toHaveBeenCalledWith(25);
      expect(onProgress).toHaveBeenCalledWith(50);
      expect(onProgress).toHaveBeenCalledWith(100);
    });

    it('should handle upload errors', async () => {
      const mockUploadTask = {
        on: jest.fn((event, onProgress, onError) => {
          if (event === 'state_changed') {
            onError(new Error('Upload failed'));
          }
        }),
      };
      mockUploadBytesResumable.mockReturnValue(mockUploadTask as any);

      await expect(uploadImageAndCreateDoc(mockUploadData)).rejects.toThrow('Upload failed');
    });

    it('should clean up storage on Firestore write failure', async () => {
      const mockUploadTask = {
        on: jest.fn((event, onProgress, onError, onComplete) => {
          if (event === 'state_changed') {
            onComplete();
          }
        }),
        snapshot: { ref: mockStorageRef, state: 'success' },
      };
      mockUploadBytesResumable.mockReturnValue(mockUploadTask as any);
      mockAddDoc.mockRejectedValue(new Error('Firestore write failed'));

      await expect(uploadImageAndCreateDoc(mockUploadData)).rejects.toThrow('Firestore write failed');
      expect(mockDeleteObject).toHaveBeenCalledWith(mockStorageRef);
    });

    it('should generate correct storage path without leading slash', async () => {
      const mockUploadTask = {
        on: jest.fn((event, onProgress, onError, onComplete) => {
          if (event === 'state_changed') {
            onComplete();
          }
        }),
        snapshot: { ref: mockStorageRef },
      };
      mockUploadBytesResumable.mockReturnValue(mockUploadTask as any);

      await uploadImageAndCreateDoc(mockUploadData);

      expect(mockRef).toHaveBeenCalledWith(
        storage,
        'crafts/user123/1234567890_test-image.jpg'
      );
      expect(mockRef).not.toHaveBeenCalledWith(
        storage,
        '/crafts/user123/1234567890_test-image.jpg'
      );
    });
  });

  describe('validateFile', () => {
    it('should validate image files correctly', () => {
      const validFile = new File(['content'], 'test.jpg', { type: 'image/jpeg' });
      const result = validateFile(validFile);
      expect(result.isValid).toBe(true);
      expect(result.error).toBeUndefined();
    });

    it('should reject non-image files', () => {
      const invalidFile = new File(['content'], 'test.txt', { type: 'text/plain' });
      const result = validateFile(invalidFile);
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('File must be an image');
    });

    it('should reject files that are too large', () => {
      const largeFile = new File(['x'.repeat(11 * 1024 * 1024)], 'large.jpg', {
        type: 'image/jpeg',
      });
      const result = validateFile(largeFile);
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('File size must be less than 10MB');
    });

    it('should reject files with names that are too long', () => {
      const longNameFile = new File(['content'], 'x'.repeat(300) + '.jpg', {
        type: 'image/jpeg',
      });
      const result = validateFile(longNameFile);
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('File name is too long');
    });
  });

  describe('generateStoragePath', () => {
    it('should generate correct storage path', () => {
      const path = generateStoragePath('user123', 'test image.jpg');
      expect(path).toMatch(/^crafts\/user123\/\d+_test_image\.jpg$/);
    });

    it('should sanitize filename by replacing spaces with underscores', () => {
      const path = generateStoragePath('user123', 'test file name.jpg');
      expect(path).toMatch(/^crafts\/user123\/\d+_test_file_name\.jpg$/);
    });
  });

  describe('deleteCraftImage', () => {
    it('should delete image from storage', async () => {
      const storagePath = 'crafts/user123/test-image.jpg';
      mockRef.mockReturnValue(mockStorageRef as any);

      await deleteCraftImage(storagePath);

      expect(mockRef).toHaveBeenCalledWith(storage, storagePath);
      expect(mockDeleteObject).toHaveBeenCalledWith(mockStorageRef);
    });

    it('should handle deletion errors', async () => {
      const storagePath = 'crafts/user123/test-image.jpg';
      mockRef.mockReturnValue(mockStorageRef as any);
      mockDeleteObject.mockRejectedValue(new Error('Delete failed'));

      await expect(deleteCraftImage(storagePath)).rejects.toThrow('Delete failed');
    });
  });
});
