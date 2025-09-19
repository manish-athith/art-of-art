// Home page with header and featured artisans section
import Head from 'next/head'
import Header from '../components/Header'
import ArtisanCard from '../components/ArtisanCard'

export default function Home() {
  // TODO: Replace with Firebase data fetching
  const featuredArtisans = [
    {
      id: '1',
      name: 'Sarah Johnson',
      title: 'Wood Carver',
      image: '/placeholder-artisan.jpg',
      location: 'Portland, OR'
    },
    {
      id: '2', 
      name: 'Mike Chen',
      title: 'Ceramic Artist',
      image: '/placeholder-artisan.jpg',
      location: 'San Francisco, CA'
    },
    {
      id: '3',
      name: 'Elena Rodriguez',
      title: 'Textile Designer',
      image: '/placeholder-artisan.jpg',
      location: 'Austin, TX'
    }
  ]

  return (
    <>
      <Head>
        <title>Artisan Hub - Discover Handcrafted Creations</title>
        <meta name="description" content="Connect with talented artisans and discover unique handcrafted items" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <Header />
      
      <main className="min-h-screen bg-gray-50">
        {/* Hero Section */}
        <section className="bg-gradient-to-br from-artisan-50 to-white py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
                Discover Amazing
                <span className="text-artisan-600"> Handcrafted</span> Items
              </h1>
              <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
                Connect with talented artisans from around the world and find unique, 
                one-of-a-kind creations that tell a story.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <a
                  href="/upload"
                  className="bg-artisan-600 hover:bg-artisan-700 text-white font-medium py-3 px-8 rounded-lg transition-colors duration-200"
                >
                  Start Selling
                </a>
                <a
                  href="#artisans"
                  className="bg-white hover:bg-gray-50 text-gray-700 font-medium py-3 px-8 rounded-lg border border-gray-300 transition-colors duration-200"
                >
                  Browse Artisans
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Featured Artisans */}
        <section id="artisans" className="py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Featured Artisans
              </h2>
              <p className="text-lg text-gray-600">
                Meet some of our talented community members
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredArtisans.map((artisan) => (
                <ArtisanCard key={artisan.id} artisan={artisan} />
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="bg-artisan-600 py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl font-bold text-white mb-4">
              Ready to Showcase Your Craft?
            </h2>
            <p className="text-xl text-artisan-100 mb-8">
              Join our community of talented artisans and start sharing your creations today.
            </p>
            <a
              href="/upload"
              className="bg-white hover:bg-gray-100 text-artisan-600 font-medium py-3 px-8 rounded-lg transition-colors duration-200"
            >
              Get Started
            </a>
          </div>
        </section>
      </main>
    </>
  )
}
