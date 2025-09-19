/**
 * TypeScript type definitions for Artisan Hub
 * Defines interfaces for artisans, crafts, and API responses
 */

export interface Artisan {
  id: string;
  uid: string; // Firebase Auth UID
  displayName: string;
  email: string;
  bio?: string;
  location?: string;
  website?: string;
  socialLinks?: {
    instagram?: string;
    facebook?: string;
    twitter?: string;
  };
  profileImageUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Craft {
  id: string;
  artisanId: string;
  title: string;
  description: string;
  tags: string[];
  imageUrl: string;
  imagePath: string; // Firebase Storage path
  materials?: string[];
  techniques?: string[];
  dimensions?: {
    width?: number;
    height?: number;
    depth?: number;
    unit: 'cm' | 'in';
  };
  price?: number;
  currency?: string;
  isAvailable: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CraftUpload {
  file: File;
  title: string;
  materials?: string[];
  techniques?: string[];
  dimensions?: {
    width?: number;
    height?: number;
    depth?: number;
    unit: 'cm' | 'in';
  };
  price?: number;
  currency?: string;
}

export interface AIImageAnalysis {
  description: string;
  tags: string[];
  materials?: string[];
  techniques?: string[];
}

export interface CloudFunctionResponse {
  success: boolean;
  data?: AIImageAnalysis;
  error?: string;
}

export interface AuthUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}

export interface UploadProgress {
  file: File;
  progress: number;
  status: 'uploading' | 'analyzing' | 'saving' | 'complete' | 'error';
  error?: string;
}
