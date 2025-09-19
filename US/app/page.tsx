/**
 * Home page component
 * Displays featured crafts and artisan highlights
 */

import { Suspense } from 'react';
import { CraftGrid } from '@/components/CraftGrid';
import { FeaturedArtisans } from '@/components/FeaturedArtisans';
import { Hero } from '@/components/Hero';

export default function HomePage() {
  return (
    <div className="space-y-12">
      <Hero />
      
      <section>
        <h2 className="text-3xl font-bold text-gray-900 mb-8">Featured Crafts</h2>
        <Suspense fallback={<CraftGridSkeleton />}>
          <CraftGrid limit={8} />
        </Suspense>
      </section>
      
      <section>
        <h2 className="text-3xl font-bold text-gray-900 mb-8">Meet Our Artisans</h2>
        <Suspense fallback={<ArtisanGridSkeleton />}>
          <FeaturedArtisans limit={6} />
        </Suspense>
      </section>
    </div>
  );
}

function CraftGridSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="card animate-pulse">
          <div className="aspect-square bg-gray-200 rounded-lg mb-4"></div>
          <div className="h-4 bg-gray-200 rounded mb-2"></div>
          <div className="h-3 bg-gray-200 rounded w-2/3"></div>
        </div>
      ))}
    </div>
  );
}

function ArtisanGridSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="card animate-pulse">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 bg-gray-200 rounded-full"></div>
            <div className="flex-1">
              <div className="h-4 bg-gray-200 rounded mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-2/3"></div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
