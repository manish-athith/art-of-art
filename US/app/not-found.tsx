/**
 * 404 Not Found page
 * Custom error page for missing routes
 */

import Link from 'next/link';
import { Home, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full text-center">
        <div className="mb-8">
          <h1 className="text-9xl font-bold text-artisan-600">404</h1>
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">
            Page Not Found
          </h2>
          <p className="text-gray-600 mb-8">
            Sorry, we couldn't find the page you're looking for. 
            It might have been moved, deleted, or doesn't exist.
          </p>
        </div>

        <div className="space-y-4">
          <Link
            href="/"
            className="inline-flex items-center space-x-2 btn-primary"
          >
            <Home className="w-4 h-4" />
            <span>Go Home</span>
          </Link>
          
          <button
            onClick={() => window.history.back()}
            className="inline-flex items-center space-x-2 btn-secondary ml-4"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Go Back</span>
          </button>
        </div>

        <div className="mt-12">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Popular Pages
          </h3>
          <div className="space-y-2">
            <Link
              href="/crafts"
              className="block text-artisan-600 hover:text-artisan-700 transition-colors"
            >
              Browse All Crafts
            </Link>
            <Link
              href="/upload"
              className="block text-artisan-600 hover:text-artisan-700 transition-colors"
            >
              Upload Your Craft
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
