/**
 * Individual craft detail page
 * Displays craft information, artisan details, and related crafts
 */

'use client';

import { useEffect, useState } from 'react';
import { doc, getDoc, collection, query, where, limit, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Craft, Artisan } from '@/types';
import Image from 'next/image';
import Link from 'next/link';
import { Tag } from '@/components/Tag';
import { CraftGrid } from '@/components/CraftGrid';
import { ArrowLeft, MapPin, Globe, Mail } from 'lucide-react';

interface CraftPageProps {
  params: {
    id: string;
  };
}

export default function CraftPage({ params }: CraftPageProps) {
  const [craft, setCraft] = useState<Craft | null>(null);
  const [artisan, setArtisan] = useState<Artisan | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadCraft = async () => {
      try {
        setLoading(true);
        
        // Load craft data
        const craftDoc = await getDoc(doc(db, 'crafts', params.id));
        if (!craftDoc.exists()) {
          setCraft(null);
          return;
        }

        const craftData = {
          id: craftDoc.id,
          ...craftDoc.data(),
          createdAt: craftDoc.data()?.createdAt?.toDate() || new Date(),
          updatedAt: craftDoc.data()?.updatedAt?.toDate() || new Date(),
        } as Craft;

        setCraft(craftData);

        // Load artisan data
        const artisanDoc = await getDoc(doc(db, 'artisans', craftData.artisanId));
        if (artisanDoc.exists()) {
          const artisanData = {
            id: artisanDoc.id,
            ...artisanDoc.data(),
            createdAt: artisanDoc.data()?.createdAt?.toDate() || new Date(),
            updatedAt: artisanDoc.data()?.updatedAt?.toDate() || new Date(),
          } as Artisan;
          setArtisan(artisanData);
        }
      } catch (error) {
        console.error('Error loading craft:', error);
      } finally {
        setLoading(false);
      }
    };

    loadCraft();
  }, [params.id]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-32 mb-6"></div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="aspect-square bg-gray-200 rounded-lg"></div>
            <div className="space-y-4">
              <div className="h-8 bg-gray-200 rounded"></div>
              <div className="h-4 bg-gray-200 rounded w-2/3"></div>
              <div className="h-20 bg-gray-200 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!craft) {
    return (
      <div className="max-w-2xl mx-auto text-center py-12">
        <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6-4h6m2 5.291A7.962 7.962 0 0112 15c-2.34 0-4.29-1.009-5.824-2.57M15 6.334c.896.061 1.785.147 2.666.257m-4.589 8.495a18.023 18.023 0 01-3.827-5.802" />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Craft Not Found</h1>
        <p className="text-gray-600 mb-6">
          The craft you're looking for doesn't exist or has been removed.
        </p>
        <Link href="/" className="btn-primary">
          Go Home
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      <Link
        href="/"
        className="inline-flex items-center space-x-2 text-gray-600 hover:text-artisan-600 mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Home</span>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
        {/* Craft Image */}
        <div className="aspect-square relative overflow-hidden rounded-lg">
          <Image
            src={craft.imageUrl}
            alt={craft.title}
            fill
            className="object-cover"
            sizes="(max-width: 1024px) 100vw, 50vw"
            priority
          />
        </div>

        {/* Craft Details */}
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{craft.title}</h1>
            <p className="text-gray-600">{craft.description}</p>
          </div>

          {/* Tags */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-3">Tags</h3>
            <div className="flex flex-wrap gap-2">
              {craft.tags.map((tag) => (
                <Tag key={tag} tag={tag} />
              ))}
            </div>
          </div>

          {/* Materials & Techniques */}
          {(craft.materials?.length || craft.techniques?.length) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {craft.materials?.length && (
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Materials</h4>
                  <ul className="text-sm text-gray-600 space-y-1">
                    {craft.materials.map((material, index) => (
                      <li key={index}>• {material}</li>
                    ))}
                  </ul>
                </div>
              )}
              
              {craft.techniques?.length && (
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Techniques</h4>
                  <ul className="text-sm text-gray-600 space-y-1">
                    {craft.techniques.map((technique, index) => (
                      <li key={index}>• {technique}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Dimensions */}
          {craft.dimensions && (
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Dimensions</h4>
              <p className="text-sm text-gray-600">
                {[
                  craft.dimensions.width && `${craft.dimensions.width}`,
                  craft.dimensions.height && `${craft.dimensions.height}`,
                  craft.dimensions.depth && `${craft.dimensions.depth}`,
                ]
                  .filter(Boolean)
                  .join(' × ')} {craft.dimensions.unit}
              </p>
            </div>
          )}

          {/* Price */}
          {craft.price && (
            <div className="flex items-center justify-between p-4 bg-artisan-50 rounded-lg">
              <div>
                <p className="text-sm text-gray-600">Price</p>
                <p className="text-2xl font-bold text-artisan-600">
                  {craft.currency || '$'}{craft.price}
                </p>
              </div>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                craft.isAvailable 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-gray-100 text-gray-800'
              }`}>
                {craft.isAvailable ? 'Available' : 'Sold'}
              </span>
            </div>
          )}

          {/* Artisan Info */}
          {artisan && (
            <div className="border-t pt-6">
              <h3 className="font-semibold text-gray-900 mb-4">Created by</h3>
              <Link
                href={`/artisan/${artisan.id}`}
                className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <div className="relative w-12 h-12 flex-shrink-0">
                  {artisan.profileImageUrl ? (
                    <Image
                      src={artisan.profileImageUrl}
                      alt={artisan.displayName}
                      fill
                      className="rounded-full object-cover"
                      sizes="48px"
                    />
                  ) : (
                    <div className="w-12 h-12 bg-artisan-100 rounded-full flex items-center justify-center">
                      <span className="text-artisan-600 font-semibold">
                        {artisan.displayName.charAt(0).toUpperCase()}
                      </span>
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-gray-900 truncate">{artisan.displayName}</h4>
                  {artisan.bio && (
                    <p className="text-sm text-gray-600 line-clamp-2">{artisan.bio}</p>
                  )}
                  <div className="flex items-center space-x-4 mt-1 text-xs text-gray-500">
                    {artisan.location && (
                      <div className="flex items-center space-x-1">
                        <MapPin className="w-3 h-3" />
                        <span>{artisan.location}</span>
                      </div>
                    )}
                    {artisan.website && (
                      <div className="flex items-center space-x-1">
                        <Globe className="w-3 h-3" />
                        <span>Website</span>
                      </div>
                    )}
                  </div>
                </div>
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Related Crafts */}
      {artisan && (
        <section>
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            More from {artisan.displayName}
          </h2>
          <CraftGrid artisanId={artisan.id} limit={4} />
        </section>
      )}
    </div>
  );
}
