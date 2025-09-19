/**
 * Individual craft detail page
 * Fetches craft document from Firestore and displays detailed information
 */

import { useState, useEffect } from 'react'
import Head from 'next/head'
import { useRouter } from 'next/router'
import Link from 'next/link'
import { doc, getDoc, updateDoc, serverTimestamp } from 'firebase/firestore'
import { httpsCallable } from 'firebase/functions'
import { db, functions } from '@/lib/firebaseClient'
import { ArrowLeft, Tag, Sparkles, RefreshCw, ExternalLink } from 'lucide-react'

interface Craft {
  id: string
  title: string
  imageUrl: string
  description?: string
  tags?: string[]
  marketingSuggestion?: string[]
  status: 'processing' | 'completed' | 'failed'
  ownerId: string
  createdAt: any
  processedAt?: any
}

export default function CraftDetail() {
  const router = useRouter()
  const { id } = router.query
  const [craft, setCraft] = useState<Craft | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [generatingMarketing, setGeneratingMarketing] = useState(false)

  useEffect(() => {
    if (!id) return

    const fetchCraft = async () => {
      try {
        setLoading(true)
        setError(null)

        const craftRef = doc(db, 'crafts', id as string)
        const craftSnap = await getDoc(craftRef)

        if (!craftSnap.exists()) {
          setError('Craft not found')
          return
        }

        const data = craftSnap.data()
        setCraft({
          id: craftSnap.id,
          title: data.title || 'Untitled',
          imageUrl: data.imageUrl || '',
          description: data.description,
          tags: data.tags || [],
          marketingSuggestion: data.marketingSuggestion || [],
          status: data.status || 'processing',
          ownerId: data.ownerId,
          createdAt: data.createdAt,
          processedAt: data.processedAt
        })
      } catch (err) {
        console.error('Error fetching craft:', err)
        setError('Failed to load craft details')
      } finally {
        setLoading(false)
      }
    }

    fetchCraft()
  }, [id])

  const handleGenerateMarketing = async () => {
    if (!craft) return

    try {
      setGeneratingMarketing(true)

      // Call Firebase callable function
      const generateMarketing = httpsCallable(functions, 'generateMarketing')
      
      const result = await generateMarketing({ craftId: craft.id })
      const data = result.data as { captions: string[], hashtags: string[] }

      // Update local state with the new marketing content
      setCraft(prev => prev ? {
        ...prev,
        marketingSuggestion: data.captions
      } : null)

    } catch (err) {
      console.error('Error generating marketing:', err)
      alert('Failed to generate marketing suggestions. Please try again.')
    } finally {
      setGeneratingMarketing(false)
    }
  }

  if (loading) {
    return (
      <>
        <Head>
          <title>Loading... - Artisan Hub</title>
        </Head>
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-artisan-600"></div>
        </div>
      </>
    )
  }

  if (error || !craft) {
    return (
      <>
        <Head>
          <title>Craft Not Found - Artisan Hub</title>
        </Head>
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="max-w-md mx-auto text-center">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6-4h6m2 5.291A7.962 7.962 0 0112 15c-2.34 0-4.29-1.009-5.824-2.57M15 6.334c.896.061 1.785.147 2.666.257m-4.589 8.495a18.023 18.023 0 01-3.827-5.802" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Craft Not Found</h1>
            <p className="text-gray-600 mb-6">
              {error || 'The craft you\'re looking for doesn\'t exist or has been removed.'}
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
        <title>{craft.title} - Artisan Hub</title>
        <meta name="description" content={craft.description || `View ${craft.title} on Artisan Hub`} />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <div className="min-h-screen bg-gray-50">
        {/* Navigation */}
        <div className="bg-white shadow-sm border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <Link
              href="/"
              className="inline-flex items-center space-x-2 text-gray-600 hover:text-artisan-600 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Home</span>
            </Link>
          </div>
        </div>

        {/* Main Content */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Image */}
            <div className="space-y-4">
              <div className="aspect-square relative overflow-hidden rounded-lg bg-white shadow-sm">
                <img
                  src={craft.imageUrl}
                  alt={craft.title}
                  className="w-full h-full object-cover"
                />
                {craft.status !== 'completed' && (
                  <div className="absolute top-4 right-4">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                      craft.status === 'processing' 
                        ? 'bg-yellow-100 text-yellow-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {craft.status === 'processing' ? 'Processing...' : 'Failed'}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Details */}
            <div className="space-y-6">
              {/* Title and Status */}
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">{craft.title}</h1>
                {craft.status === 'completed' && (
                  <div className="flex items-center space-x-2 text-green-600">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="text-sm font-medium">AI Analysis Complete</span>
                  </div>
                )}
              </div>

              {/* Description */}
              {craft.description ? (
                <div>
                  <h2 className="text-lg font-semibold text-gray-900 mb-3">Description</h2>
                  <p className="text-gray-700 leading-relaxed">{craft.description}</p>
                </div>
              ) : craft.status === 'processing' ? (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <div className="flex items-center space-x-2">
                    <RefreshCw className="w-4 h-4 text-yellow-600 animate-spin" />
                    <span className="text-yellow-800 font-medium">AI is analyzing your craft...</span>
                  </div>
                  <p className="text-yellow-700 text-sm mt-1">
                    This usually takes 30-60 seconds. The description and tags will appear here once complete.
                  </p>
                </div>
              ) : (
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                  <p className="text-gray-600">No description available</p>
                </div>
              )}

              {/* Tags */}
              {craft.tags && craft.tags.length > 0 && (
                <div>
                  <h2 className="text-lg font-semibold text-gray-900 mb-3 flex items-center space-x-2">
                    <Tag className="w-5 h-5" />
                    <span>Tags</span>
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {craft.tags.map((tag, index) => (
                      <span
                        key={index}
                        className="inline-block bg-artisan-100 text-artisan-700 text-sm px-3 py-1 rounded-full font-medium"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Marketing Assistant */}
              <div className="bg-gradient-to-br from-artisan-50 to-white border border-artisan-200 rounded-lg p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
                  <Sparkles className="w-5 h-5 text-artisan-600" />
                  <span>Marketing Assistant</span>
                </h2>

                {craft.marketingSuggestion && craft.marketingSuggestion.length > 0 ? (
                  <div className="space-y-4">
                    <p className="text-gray-700 text-sm">
                      Here are some marketing suggestions for your craft:
                    </p>
                    <div className="space-y-3">
                      {craft.marketingSuggestion.map((suggestion, index) => (
                        <div key={index} className="bg-white border border-artisan-200 rounded-lg p-4">
                          <p className="text-gray-800 text-sm leading-relaxed">{suggestion}</p>
                          <button
                            onClick={() => navigator.clipboard.writeText(suggestion)}
                            className="mt-2 text-artisan-600 hover:text-artisan-700 text-xs font-medium"
                          >
                            Copy to clipboard
                          </button>
                        </div>
                      ))}
                    </div>
                    <button
                      onClick={handleGenerateMarketing}
                      disabled={generatingMarketing}
                      className="btn-secondary text-sm"
                    >
                      {generatingMarketing ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          <span>Generating...</span>
                        </>
                      ) : (
                        'Generate New Suggestions'
                      )}
                    </button>
                  </div>
                ) : (
                  <div className="text-center">
                    <p className="text-gray-600 mb-4">
                      Generate AI-powered marketing suggestions for your craft
                    </p>
                    <button
                      onClick={handleGenerateMarketing}
                      disabled={generatingMarketing || craft.status !== 'completed'}
                      className="btn-primary flex items-center space-x-2 mx-auto"
                    >
                      {generatingMarketing ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          <span>Generating...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4" />
                          <span>Generate Marketing Suggestions</span>
                        </>
                      )}
                    </button>
                    {craft.status !== 'completed' && (
                      <p className="text-gray-500 text-xs mt-2">
                        Available after AI analysis is complete
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="flex space-x-4">
                <Link
                  href={`/artisan/${craft.ownerId}`}
                  className="btn-secondary flex items-center space-x-2"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>View Artisan Profile</span>
                </Link>
                <button
                  onClick={() => window.open(craft.imageUrl, '_blank')}
                  className="btn-secondary flex items-center space-x-2"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>View Full Image</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}