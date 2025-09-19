/**
 * Artisan profile page
 * Displays artisan information and their craft gallery
 */

'use client';

import { useEffect, useState } from 'react';
import { doc, getDoc, collection, query, where, orderBy, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Artisan, Craft } from '@/types';
import Image from 'next/image';
import Link from 'next/link';
import { CraftGrid } from '@/components/CraftGrid';
import { ArrowLeft, MapPin, Globe, Mail, Instagram, Facebook, Twitter } from 'lucide-react';

interface ArtisanPageProps {
  params: {
    id: string;
  };
}

export default function ArtisanPage({ params }: ArtisanPageProps) {
  const [artisan, setArtisan] = useState<Artisan | null>(null);
  const [crafts, setCrafts] = useState<Craft[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadArtisan = async () => {
      try {
        setLoading(true);
        
        // Load artisan data
        const artisanDoc = await getDoc(doc(db, 'artisans', params.id));
        if (!artisanDoc.exists()) {
          setArtisan(null);
          return;
        }

        const artisanData = {
          id: artisanDoc.id,
          ...artisanDoc.data(),
          createdAt: artisanDoc.data()?.createdAt?.toDate() || new Date(),
          updatedAt: artisanDoc.data()?.updatedAt?.toDate() || new Date(),
        } as Artisan;

        setArtisan(artisanData);

        // Load artisan's crafts
        const craftsQuery = query(
          collection(db, 'crafts'),
          where('artisanId', '==', params.id),
          orderBy('createdAt', 'desc')
        );
        
        const craftsSnapshot = await getDocs(craftsQuery);
        const craftsData = craftsSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt?.toDate() || new Date(),
          updatedAt: doc.data().updatedAt?.toDate() || new Date(),
        })) as Craft[];

        setCrafts(craftsData);
      } catch (error) {
        console.error('Error loading artisan:', error);
      } finally {
        setLoading(false);
      }
    };

    loadArtisan();
  }, [params.id]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-32 mb-6"></div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1">
              <div className="w-32 h-32 bg-gray-200 rounded-full mx-auto mb-4"></div>
              <div className="h-6 bg-gray-200 rounded mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-2/3 mx-auto"></div>
            </div>
            <div className="lg:col-span-2">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="aspect-square bg-gray-200 rounded-lg"></div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!artisan) {
    return (
      <div className="max-w-2xl mx-auto text-center py-12">
        <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Artisan Not Found</h1>
        <p className="text-gray-600 mb-6">
          The artisan you're looking for doesn't exist or has been removed.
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
        {/* Artisan Profile */}
        <div className="lg:col-span-1">
          <div className="card text-center">
            <div className="relative w-32 h-32 mx-auto mb-6">
              {artisan.profileImageUrl ? (
                <Image
                  src={artisan.profileImageUrl}
                  alt={artisan.displayName}
                  fill
                  className="rounded-full object-cover"
                  sizes="128px"
                />
              ) : (
                <div className="w-32 h-32 bg-artisan-100 rounded-full flex items-center justify-center">
                  <span className="text-artisan-600 font-bold text-4xl">
                    {artisan.displayName.charAt(0).toUpperCase()}
                  </span>
                </div>
              )}
            </div>

            <h1 className="text-2xl font-bold text-gray-900 mb-2">{artisan.displayName}</h1>
            
            {artisan.bio && (
              <p className="text-gray-600 mb-6">{artisan.bio}</p>
            )}

            <div className="space-y-4">
              {artisan.location && (
                <div className="flex items-center justify-center space-x-2 text-gray-600">
                  <MapPin className="w-4 h-4" />
                  <span>{artisan.location}</span>
                </div>
              )}

              {artisan.website && (
                <a
                  href={artisan.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center space-x-2 text-artisan-600 hover:text-artisan-700"
                >
                  <Globe className="w-4 h-4" />
                  <span>Website</span>
                </a>
              )}

              {/* Social Links */}
              {(artisan.socialLinks?.instagram || artisan.socialLinks?.facebook || artisan.socialLinks?.twitter) && (
                <div className="flex justify-center space-x-4">
                  {artisan.socialLinks?.instagram && (
                    <a
                      href={artisan.socialLinks.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-gray-400 hover:text-pink-600 transition-colors"
                    >
                      <Instagram className="w-5 h-5" />
                    </a>
                  )}
                  {artisan.socialLinks?.facebook && (
                    <a
                      href={artisan.socialLinks.facebook}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-gray-400 hover:text-blue-600 transition-colors"
                    >
                      <Facebook className="w-5 h-5" />
                    </a>
                  )}
                  {artisan.socialLinks?.twitter && (
                    <a
                      href={artisan.socialLinks.twitter}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-gray-400 hover:text-blue-400 transition-colors"
                    >
                      <Twitter className="w-5 h-5" />
                    </a>
                  )}
                </div>
              )}

              <div className="pt-4 border-t border-gray-200">
                <div className="grid grid-cols-2 gap-4 text-center">
                  <div>
                    <p className="text-2xl font-bold text-gray-900">{crafts.length}</p>
                    <p className="text-sm text-gray-600">Crafts</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900">
                      {new Date(artisan.createdAt).getFullYear()}
                    </p>
                    <p className="text-sm text-gray-600">Joined</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Crafts Gallery */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              {crafts.length > 0 ? `${crafts.length} Craft${crafts.length === 1 ? '' : 's'}` : 'No Crafts Yet'}
            </h2>
          </div>

          {crafts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {crafts.map((craft) => (
                <Link key={craft.id} href={`/craft/${craft.id}`} className="group">
                  <div className="card hover:shadow-lg transition-shadow duration-200">
                    <div className="aspect-square relative overflow-hidden rounded-lg mb-4">
                      <Image
                        src={craft.imageUrl}
                        alt={craft.title}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-200"
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <h3 className="font-semibold text-gray-900 group-hover:text-artisan-600 transition-colors">
                        {craft.title}
                      </h3>
                      
                      <p className="text-gray-600 text-sm line-clamp-2">
                        {craft.description}
                      </p>
                      
                      {craft.price && (
                        <p className="font-semibold text-artisan-600">
                          {craft.currency || '$'}{craft.price}
                        </p>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-gray-50 rounded-lg">
              <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No crafts yet</h3>
              <p className="text-gray-600">This artisan hasn't uploaded any crafts yet.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
