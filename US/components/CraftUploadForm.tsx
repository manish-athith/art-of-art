/**
 * Craft upload form component
 * Handles file upload, form data, and AI analysis
 */

'use client';

import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { useAuth } from './AuthProvider';
import { uploadCraftImage } from '@/lib/storage';
import { analyzeCraftImage } from '@/lib/api';
import { addDoc, collection } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { CraftUpload, UploadProgress as UploadProgressType, Craft } from '@/types';
import toast from 'react-hot-toast';
import { Upload, X, Sparkles } from 'lucide-react';

interface CraftUploadFormProps {
  onUpload: (craftData: CraftUpload) => void;
  onUploadComplete: (craft: Craft) => void;
  onProgress: (progress: UploadProgressType[]) => void;
}

export function CraftUploadForm({ onUpload, onUploadComplete, onProgress }: CraftUploadFormProps) {
  const { user } = useAuth();
  const [formData, setFormData] = useState<CraftUpload>({
    file: null as any,
    title: '',
    materials: [],
    techniques: [],
    dimensions: { unit: 'cm' },
    price: undefined,
    currency: 'USD',
  });
  const [isUploading, setIsUploading] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<any>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      setFormData(prev => ({
        ...prev,
        file: acceptedFiles[0],
      }));
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.webp'],
    },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024, // 10MB
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type } = e.target;
    
    if (type === 'number') {
      setFormData(prev => ({
        ...prev,
        [name]: value ? Number(value) : undefined,
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handleArrayInputChange = (field: 'materials' | 'techniques', value: string) => {
    const items = value.split(',').map(item => item.trim()).filter(Boolean);
    setFormData(prev => ({
      ...prev,
      [field]: items,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.file || !user) {
      toast.error('Please select an image and ensure you are signed in');
      return;
    }

    setIsUploading(true);
    onProgress([{
      file: formData.file,
      progress: 0,
      status: 'uploading',
    }]);

    try {
      // Upload image to Firebase Storage
      const { url: imageUrl, path: imagePath } = await uploadCraftImage(
        formData.file,
        user.uid,
        (progress) => {
          onProgress([progress]);
        }
      );

      onProgress([{
        file: formData.file,
        progress: 50,
        status: 'analyzing',
      }]);

      // Analyze image with AI
      const analysis = await analyzeCraftImage(imageUrl, user.uid);
      setAiAnalysis(analysis);

      onProgress([{
        file: formData.file,
        progress: 75,
        status: 'saving',
      }]);

      // Save craft to Firestore
      const craftData: Omit<Craft, 'id'> = {
        artisanId: user.uid,
        title: formData.title || analysis.description.split(' ').slice(0, 5).join(' '),
        description: analysis.description,
        tags: analysis.tags,
        imageUrl,
        imagePath,
        materials: analysis.materials || formData.materials || [],
        techniques: analysis.techniques || formData.techniques || [],
        dimensions: formData.dimensions,
        price: formData.price,
        currency: formData.currency,
        isAvailable: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const docRef = await addDoc(collection(db, 'crafts'), craftData);
      const craft = { id: docRef.id, ...craftData };

      onProgress([{
        file: formData.file,
        progress: 100,
        status: 'complete',
      }]);

      toast.success('Craft uploaded successfully!');
      onUploadComplete(craft);

    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Failed to upload craft. Please try again.');
      
      onProgress([{
        file: formData.file,
        progress: 0,
        status: 'error',
        error: error instanceof Error ? error.message : 'Upload failed',
      }]);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Image Upload */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Craft Photo *
        </label>
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
            isDragActive
              ? 'border-artisan-500 bg-artisan-50'
              : 'border-gray-300 hover:border-artisan-400'
          }`}
        >
          <input {...getInputProps()} />
          {formData.file ? (
            <div className="space-y-2">
              <div className="w-16 h-16 bg-artisan-100 rounded-lg flex items-center justify-center mx-auto">
                <Upload className="w-8 h-8 text-artisan-600" />
              </div>
              <p className="text-sm text-gray-600">{formData.file.name}</p>
              <button
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, file: null as any }))}
                className="text-red-600 hover:text-red-700 text-sm"
              >
                Remove
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              <Upload className="w-12 h-12 text-gray-400 mx-auto" />
              <p className="text-gray-600">
                {isDragActive
                  ? 'Drop the image here...'
                  : 'Drag & drop an image, or click to select'
                }
              </p>
              <p className="text-sm text-gray-500">
                PNG, JPG, WEBP up to 10MB
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Title */}
      <div>
        <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
          Title
        </label>
        <input
          type="text"
          id="title"
          name="title"
          value={formData.title}
          onChange={handleInputChange}
          className="input-field"
          placeholder="Enter a title for your craft"
        />
        <p className="text-xs text-gray-500 mt-1">
          Leave empty to auto-generate from AI analysis
        </p>
      </div>

      {/* Materials */}
      <div>
        <label htmlFor="materials" className="block text-sm font-medium text-gray-700 mb-1">
          Materials
        </label>
        <input
          type="text"
          id="materials"
          value={formData.materials?.join(', ') || ''}
          onChange={(e) => handleArrayInputChange('materials', e.target.value)}
          className="input-field"
          placeholder="wood, metal, fabric (comma-separated)"
        />
      </div>

      {/* Techniques */}
      <div>
        <label htmlFor="techniques" className="block text-sm font-medium text-gray-700 mb-1">
          Techniques
        </label>
        <input
          type="text"
          id="techniques"
          value={formData.techniques?.join(', ') || ''}
          onChange={(e) => handleArrayInputChange('techniques', e.target.value)}
          className="input-field"
          placeholder="carving, welding, sewing (comma-separated)"
        />
      </div>

      {/* Dimensions */}
      <div className="grid grid-cols-3 gap-4">
        <div>
          <label htmlFor="width" className="block text-sm font-medium text-gray-700 mb-1">
            Width
          </label>
          <input
            type="number"
            id="width"
            name="width"
            value={formData.dimensions?.width || ''}
            onChange={(e) => setFormData(prev => ({
              ...prev,
              dimensions: { ...prev.dimensions!, width: e.target.value ? Number(e.target.value) : undefined }
            }))}
            className="input-field"
            placeholder="0"
          />
        </div>
        <div>
          <label htmlFor="height" className="block text-sm font-medium text-gray-700 mb-1">
            Height
          </label>
          <input
            type="number"
            id="height"
            name="height"
            value={formData.dimensions?.height || ''}
            onChange={(e) => setFormData(prev => ({
              ...prev,
              dimensions: { ...prev.dimensions!, height: e.target.value ? Number(e.target.value) : undefined }
            }))}
            className="input-field"
            placeholder="0"
          />
        </div>
        <div>
          <label htmlFor="unit" className="block text-sm font-medium text-gray-700 mb-1">
            Unit
          </label>
          <select
            id="unit"
            value={formData.dimensions?.unit || 'cm'}
            onChange={(e) => setFormData(prev => ({
              ...prev,
              dimensions: { ...prev.dimensions!, unit: e.target.value as 'cm' | 'in' }
            }))}
            className="input-field"
          >
            <option value="cm">cm</option>
            <option value="in">in</option>
          </select>
        </div>
      </div>

      {/* Price */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="price" className="block text-sm font-medium text-gray-700 mb-1">
            Price
          </label>
          <input
            type="number"
            id="price"
            name="price"
            value={formData.price || ''}
            onChange={handleInputChange}
            className="input-field"
            placeholder="0.00"
            step="0.01"
          />
        </div>
        <div>
          <label htmlFor="currency" className="block text-sm font-medium text-gray-700 mb-1">
            Currency
          </label>
          <select
            id="currency"
            name="currency"
            value={formData.currency || 'USD'}
            onChange={handleInputChange}
            className="input-field"
          >
            <option value="USD">USD</option>
            <option value="EUR">EUR</option>
            <option value="GBP">GBP</option>
            <option value="CAD">CAD</option>
          </select>
        </div>
      </div>

      {/* AI Analysis Preview */}
      {aiAnalysis && (
        <div className="bg-artisan-50 border border-artisan-200 rounded-lg p-4">
          <div className="flex items-center space-x-2 mb-3">
            <Sparkles className="w-5 h-5 text-artisan-600" />
            <h3 className="font-medium text-artisan-800">AI Analysis Preview</h3>
          </div>
          <div className="space-y-2 text-sm">
            <div>
              <span className="font-medium text-gray-700">Description:</span>
              <p className="text-gray-600">{aiAnalysis.description}</p>
            </div>
            <div>
              <span className="font-medium text-gray-700">Tags:</span>
              <div className="flex flex-wrap gap-1 mt-1">
                {aiAnalysis.tags.map((tag: string) => (
                  <span key={tag} className="bg-artisan-100 text-artisan-700 text-xs px-2 py-1 rounded-full">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Submit Button */}
      <button
        type="submit"
        disabled={!formData.file || isUploading}
        className="w-full btn-primary flex items-center justify-center space-x-2"
      >
        {isUploading ? (
          <>
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
            <span>Uploading...</span>
          </>
        ) : (
          <>
            <Sparkles className="w-4 h-4" />
            <span>Upload & Analyze</span>
          </>
        )}
      </button>
    </form>
  );
}
