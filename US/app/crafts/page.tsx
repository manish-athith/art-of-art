/**
 * Crafts listing page
 * Displays all crafts with search and filtering options
 */

import { Suspense } from 'react';
import { CraftGrid } from '@/components/CraftGrid';
import { SearchFilters } from '@/components/SearchFilters';

export default function CraftsPage() {
  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Discover Amazing Crafts
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          Explore handcrafted creations from talented artisans around the world.
        </p>
      </div>

      <SearchFilters />

      <Suspense fallback={<CraftGridSkeleton />}>
        <CraftGrid />
      </Suspense>
    </div>
  );
}

function CraftGridSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {Array.from({ length: 12 }).map((_, i) => (
        <div key={i} className="card animate-pulse">
          <div className="aspect-square bg-gray-200 rounded-lg mb-4"></div>
          <div className="h-4 bg-gray-200 rounded mb-2"></div>
          <div className="h-3 bg-gray-200 rounded w-2/3"></div>
        </div>
      ))}
    </div>
  );
}
