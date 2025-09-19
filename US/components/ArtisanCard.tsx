// Artisan card component for displaying artisan information in grid layouts
import Link from 'next/link'

interface ArtisanCardProps {
  artisan: {
    id: string
    name: string
    title: string
    image: string
    location: string
  }
}

export default function ArtisanCard({ artisan }: ArtisanCardProps) {
  return (
    <Link href={`/artisan/${artisan.id}`} className="group">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow duration-200">
        {/* Artisan Image */}
        <div className="w-20 h-20 bg-artisan-100 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-artisan-200 transition-colors">
          <span className="text-2xl font-bold text-artisan-600">
            {artisan.name.charAt(0)}
          </span>
        </div>

        {/* Artisan Info */}
        <div className="text-center">
          <h3 className="text-lg font-semibold text-gray-900 mb-1 group-hover:text-artisan-600 transition-colors">
            {artisan.name}
          </h3>
          <p className="text-sm text-artisan-600 font-medium mb-2">
            {artisan.title}
          </p>
          <p className="text-sm text-gray-500">
            {artisan.location}
          </p>
        </div>

        {/* TODO: Add Firebase integration for:
            - Real artisan profile images from Firebase Storage
            - Craft count display
            - Rating/review system
            - Follow/unfollow functionality
            - Online status indicator
        */}
      </div>
    </Link>
  )
}