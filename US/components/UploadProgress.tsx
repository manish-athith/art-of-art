/**
 * Upload progress component
 * Shows real-time upload and analysis progress
 */

import { UploadProgress as UploadProgressType } from '@/types';
import { CheckCircle, AlertCircle, Loader, Upload } from 'lucide-react';

interface UploadProgressProps {
  progress: UploadProgressType[];
}

export function UploadProgress({ progress }: UploadProgressProps) {
  if (progress.length === 0) {
    return (
      <div className="card">
        <h3 className="font-semibold text-gray-900 mb-4">Upload Progress</h3>
        <div className="text-center py-8 text-gray-500">
          <Upload className="w-12 h-12 mx-auto mb-2 text-gray-300" />
          <p>Upload progress will appear here</p>
        </div>
      </div>
    );
  }

  const currentProgress = progress[progress.length - 1];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'complete':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'error':
        return <AlertCircle className="w-5 h-5 text-red-600" />;
      default:
        return <Loader className="w-5 h-5 text-artisan-600 animate-spin" />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'uploading':
        return 'Uploading image...';
      case 'analyzing':
        return 'Analyzing with AI...';
      case 'saving':
        return 'Saving craft data...';
      case 'complete':
        return 'Upload complete!';
      case 'error':
        return 'Upload failed';
      default:
        return 'Processing...';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'complete':
        return 'text-green-600';
      case 'error':
        return 'text-red-600';
      default:
        return 'text-artisan-600';
    }
  };

  return (
    <div className="card">
      <h3 className="font-semibold text-gray-900 mb-4">Upload Progress</h3>
      
      <div className="space-y-4">
        <div className="flex items-center space-x-3">
          {getStatusIcon(currentProgress.status)}
          <div className="flex-1">
            <p className={`font-medium ${getStatusColor(currentProgress.status)}`}>
              {getStatusText(currentProgress.status)}
            </p>
            <p className="text-sm text-gray-600">{currentProgress.file.name}</p>
          </div>
        </div>

        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-artisan-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${currentProgress.progress}%` }}
          ></div>
        </div>

        <p className="text-sm text-gray-600 text-center">
          {Math.round(currentProgress.progress)}% complete
        </p>

        {currentProgress.error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3">
            <p className="text-sm text-red-700">{currentProgress.error}</p>
          </div>
        )}
      </div>
    </div>
  );
}
