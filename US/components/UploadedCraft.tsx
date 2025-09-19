/**
 * Uploaded craft success component
 * Shows confirmation and next steps after successful upload
 */

import Link from 'next/link';
import { Craft } from '@/types';
import { CheckCircle, Eye, Plus, ArrowRight } from 'lucide-react';

interface UploadedCraftProps {
  craft: Craft;
  onNewUpload: () => void;
}

export function UploadedCraft({ craft, onNewUpload }: UploadedCraftProps) {
  return (
    <div className="max-w-2xl mx-auto text-center">
      <div className="card">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="w-8 h-8 text-green-600" />
        </div>
        
        <h1 className="text-2xl font-bold text-gray-900 mb-4">
          Craft Uploaded Successfully!
        </h1>
        
        <p className="text-gray-600 mb-8">
          Your craft "{craft.title}" has been uploaded and is now live on Artisan Hub.
        </p>

        <div className="bg-gray-50 rounded-lg p-6 mb-8">
          <h3 className="font-semibold text-gray-900 mb-4">AI-Generated Content</h3>
          <div className="space-y-4 text-left">
            <div>
              <h4 className="font-medium text-gray-700 mb-2">Description:</h4>
              <p className="text-gray-600 text-sm">{craft.description}</p>
            </div>
            <div>
              <h4 className="font-medium text-gray-700 mb-2">Tags:</h4>
              <div className="flex flex-wrap gap-2">
                {craft.tags.map((tag) => (
                  <span key={tag} className="bg-artisan-100 text-artisan-700 text-xs px-2 py-1 rounded-full">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href={`/craft/${craft.id}`}
            className="btn-primary flex items-center justify-center space-x-2"
          >
            <Eye className="w-4 h-4" />
            <span>View Craft</span>
          </Link>
          
          <button
            onClick={onNewUpload}
            className="btn-secondary flex items-center justify-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>Upload Another</span>
          </button>
        </div>

        <div className="mt-8 pt-6 border-t border-gray-200">
          <p className="text-sm text-gray-600 mb-4">What's next?</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center text-sm">
            <Link
              href={`/artisan/${craft.artisanId}`}
              className="flex items-center space-x-2 text-artisan-600 hover:text-artisan-700"
            >
              <span>View Your Profile</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
            
            <Link
              href="/crafts"
              className="flex items-center space-x-2 text-artisan-600 hover:text-artisan-700"
            >
              <span>Browse All Crafts</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
