/**
 * Craft grid component
 * Displays a grid of craft items with pagination
 */

'use client';

import { useEffect, useState } from 'react';
import { collection, query, orderBy, limit, getDocs, startAfter, DocumentSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Craft } from '@/types';
import { CraftCard } from './CraftCard';
import { LoadMoreButton } from './LoadMoreButton';

interface CraftGridProps {
  limit?: number;
  artisanId?: string;
}

export function CraftGrid({ limit: initialLimit = 12, artisanId }: CraftGridProps) {
  const [crafts, setCrafts] = useState<Craft[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastDoc, setLastDoc] = useState<DocumentSnapshot | null>(null);
  const [hasMore, setHasMore] = useState(true);

  const loadCrafts = async (isLoadMore = false) => {
    try {
      setLoading(true);
      
      let q = query(
        collection(db, 'crafts'),
        orderBy('createdAt', 'desc'),
        limit(initialLimit)
      );

      if (artisanId) {
        q = query(
          collection(db, 'crafts'),
          orderBy('createdAt', 'desc'),
          limit(initialLimit)
        );
      }

      if (isLoadMore && lastDoc) {
        q = query(q, startAfter(lastDoc));
      }

      const snapshot = await getDocs(q);
      const newCrafts = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        updatedAt: doc.data().updatedAt?.toDate() || new Date(),
      })) as Craft[];

      if (isLoadMore) {
        setCrafts(prev => [...prev, ...newCrafts]);
      } else {
        setCrafts(newCrafts);
      }

      setLastDoc(snapshot.docs[snapshot.docs.length - 1] || null);
      setHasMore(snapshot.docs.length === initialLimit);
    } catch (error) {
      console.error('Error loading crafts:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCrafts();
  }, [artisanId]);

  const handleLoadMore = () => {
    loadCrafts(true);
  };

  if (loading && crafts.length === 0) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {Array.from({ length: initialLimit }).map((_, i) => (
          <div key={i} className="card animate-pulse">
            <div className="aspect-square bg-gray-200 rounded-lg mb-4"></div>
            <div className="h-4 bg-gray-200 rounded mb-2"></div>
            <div className="h-3 bg-gray-200 rounded w-2/3"></div>
          </div>
        ))}
      </div>
    );
  }

  if (crafts.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">No crafts found</h3>
        <p className="text-gray-600">Be the first to upload a craft!</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {crafts.map((craft) => (
          <CraftCard key={craft.id} craft={craft} />
        ))}
      </div>
      
      {hasMore && (
        <LoadMoreButton
          onClick={handleLoadMore}
          loading={loading}
        />
      )}
    </div>
  );
}
