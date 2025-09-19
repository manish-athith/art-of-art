/**
 * Craft card component for displaying individual crafts in grid layouts
 * Used in profile page and craft listings
 */

import Link from 'next/link'

interface CraftCardProps {
  craft: {
    id: string
    title: string
    imageUrl: string
    description?: string
    tags?: string[]
    status: 'processing' | 'completed' | 'failed'
  }
}

export default function CraftCard({ craft }: CraftCardProps) {
  return (
    <Link href={`/artisan/${craft.id}`} className="group">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow duration-200">
        {/* Craft Image */}
        <div className="aspect-square relative overflow-hidden rounded-lg mb-4">
          <img
            src={craft.imageUrl}
            alt={craft.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
          />
          {/* Status Badge */}
          <div className="absolute top-2 right-2">
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
              craft.status === 'completed' 
                ? 'bg-green-100 text-green-800' 
                : craft.status === 'processing'
                ? 'bg-yellow-100 text-yellow-800'
                : 'bg-red-100 text-red-800'
            }`}>
              {craft.status}
            </span>
          </div>
        </div>
        
        {/* Craft Info */}
        <div className="space-y-2">
          <h3 className="font-semibold text-gray-900 group-hover:text-artisan-600 transition-colors line-clamp-2">
            {craft.title}
          </h3>
          
          {craft.description && (
            <p className="text-gray-600 text-sm line-clamp-2">
              {craft.description}
            </p>
          )}
          
          {craft.tags && craft.tags.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {craft.tags.slice(0, 3).map((tag, index) => (
                <span
                  key={index}
                  className="inline-block bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded-full"
                >
                  {tag}
                </span>
              ))}
              {craft.tags.length > 3 && (
                <span className="text-xs text-gray-500">
                  +{craft.tags.length - 3} more
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </Link>
  )
}