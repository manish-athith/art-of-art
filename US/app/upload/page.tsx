/**
 * Craft upload page
 * Allows artisans to upload craft photos and get AI-generated descriptions
 */

'use client';

import { useState } from 'react';
import { useAuth } from '@/components/AuthProvider';
import { CraftUploadForm } from '@/components/CraftUploadForm';
import { UploadProgress } from '@/components/UploadProgress';
import { UploadedCraft } from '@/components/UploadedCraft';
import { CraftUpload, UploadProgress as UploadProgressType } from '@/types';
import { useRouter } from 'next/navigation';

export default function UploadPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [uploadProgress, setUploadProgress] = useState<UploadProgressType[]>([]);
  const [uploadedCraft, setUploadedCraft] = useState<any>(null);

  if (!user) {
    return (
      <div className="max-w-2xl mx-auto text-center py-12">
        <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Sign in required</h1>
        <p className="text-gray-600 mb-6">
          You need to be signed in to upload crafts. Please sign in to continue.
        </p>
        <button
          onClick={() => router.push('/')}
          className="btn-primary"
        >
          Go to Home
        </button>
      </div>
    );
  }

  const handleUpload = (craftData: CraftUpload) => {
    // This will be handled by the CraftUploadForm component
    console.log('Upload started:', craftData);
  };

  const handleUploadComplete = (craft: any) => {
    setUploadedCraft(craft);
  };

  const handleNewUpload = () => {
    setUploadedCraft(null);
    setUploadProgress([]);
  };

  if (uploadedCraft) {
    return (
      <UploadedCraft
        craft={uploadedCraft}
        onNewUpload={handleNewUpload}
      />
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          Upload Your Craft
        </h1>
        <p className="text-gray-600">
          Upload a photo of your craft and let AI generate a beautiful description and tags for you.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <CraftUploadForm
            onUpload={handleUpload}
            onUploadComplete={handleUploadComplete}
            onProgress={setUploadProgress}
          />
        </div>
        
        <div>
          <UploadProgress progress={uploadProgress} />
        </div>
      </div>
    </div>
  );
}
