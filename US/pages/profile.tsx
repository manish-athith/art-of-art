/**
 * User profile page showing their uploaded crafts
 * Uses real-time Firestore listener to display crafts grid
 */

import { useState, useEffect } from 'react'
import Head from 'next/head'
import Link from 'next/link'
import { useUser } from '@/hooks/useUser'
import { collection, query, where, orderBy, onSnapshot, DocumentData } from 'firebase/firestore'
import { db } from '@/lib/firebaseClient'
import ArtisanCard from '@/components/ArtisanCard'
import { Plus, Upload } from 'lucide-react'

interface Craft {
  id: string
  title: string
  imageUrl: string
  description?: string
  tags?: string[]
  status: 'processing' | 'completed' | 'failed'
  createdAt: any
}

export default function Profile() {
  const { user, loading: userLoading } = useUser()
  const [crafts, setCrafts] = useState<Craft[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!user) {
      setLoading(false)
      return
    }

    // Set up real-time listener for user's crafts
    const craftsRef = collection(db, 'crafts')
    const q = query(
      craftsRef,
      where('ownerId', '==', user.uid),
      orderBy('createdAt', 'desc')
    )

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const craftsData: Craft[] = []
        snapshot.forEach((doc) => {
          const data = doc.data()
          craftsData.push({
            id: doc.id,
            title: data.title || 'Untitled',
            imageUrl: data.imageUrl || '',
            description: data.description,
            tags: data.tags || [],
            status: data.status || 'processing',
            createdAt: data.createdAt
          })
        })
        setCrafts(craftsData)
        setLoading(false)
        setError(null)
      },
      (err) => {
        console.error('Error fetching crafts:', err)
        setError('Failed to load crafts')
        setLoading(false)
      }
    )

    // Cleanup listener on unmount
    return () => unsubscribe()
  }, [user])

  if (userLoading) {
    return (
      <>
        <Head>
          <title>Loading... - Artisan Hub</title>
        </Head>
        <div className="min-h-screen flex items-center justify-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-artisan-600"></div>
        </div>
      </>
    )
  }

  if (!user) {
    return (
      <>
        <Head>
          <title>Sign In Required - Artisan Hub</title>
        </Head>
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="max-w-md mx-auto text-center">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Sign In Required</h1>
            <p className="text-gray-600 mb-6">
              Please sign in to view your profile and manage your crafts.
            </p>
            <Link href="/" className="btn-primary">
              Go to Home
            </Link>
          </div>
        </div>
      </>
    )
  }

  return (
    <>
      <Head>
        <title>My Profile - Artisan Hub</title>
        <meta name="description" content="Manage your artisan profile and uploaded crafts" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <div className="bg-white shadow-sm border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">My Profile</h1>
                <p className="text-gray-600 mt-1">
                  Manage your crafts and artisan profile
                </p>
              </div>
              <Link
                href="/upload"
                className="btn-primary flex items-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>Upload New Craft</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="card animate-pulse">
                  <div className="aspect-square bg-gray-200 rounded-lg mb-4"></div>
                  <div className="h-4 bg-gray-200 rounded mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="text-center py-12">
              <div className="w-24 h-24 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-12 h-12 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">Error Loading Crafts</h3>
              <p className="text-gray-600 mb-4">{error}</p>
              <button
                onClick={() => window.location.reload()}
                className="btn-primary"
              >
                Try Again
              </button>
            </div>
          ) : crafts.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Upload className="w-12 h-12 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Crafts Yet</h3>
              <p className="text-gray-600 mb-6">
                Start building your portfolio by uploading your first craft.
              </p>
              <Link href="/upload" className="btn-primary">
                Upload Your First Craft
              </Link>
            </div>
          ) : (
            <>
              {/* Stats */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="card text-center">
                  <div className="text-3xl font-bold text-artisan-600 mb-2">
                    {crafts.length}
                  </div>
                  <div className="text-gray-600">Total Crafts</div>
                </div>
                <div className="card text-center">
                  <div className="text-3xl font-bold text-green-600 mb-2">
                    {crafts.filter(craft => craft.status === 'completed').length}
                  </div>
                  <div className="text-gray-600">Completed</div>
                </div>
                <div className="card text-center">
                  <div className="text-3xl font-bold text-yellow-600 mb-2">
                    {crafts.filter(craft => craft.status === 'processing').length}
                  </div>
                  <div className="text-gray-600">Processing</div>
                </div>
              </div>

              {/* Crafts Grid */}
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Your Crafts</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {crafts.map((craft) => (
                    <Link key={craft.id} href={`/artisan/${craft.id}`}>
                      <div className="card hover:shadow-lg transition-shadow duration-200 group">
                        <div className="aspect-square relative overflow-hidden rounded-lg mb-4">
                          <img
                            src={craft.imageUrl}
                            alt={craft.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                          />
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
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  )
}