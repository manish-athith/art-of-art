/**
 * Hero section component
 * Main landing section with call-to-action
 */

import Link from 'next/link';
import { ArrowRight, Sparkles } from 'lucide-react';

export function Hero() {
  return (
    <section className="text-center py-16 bg-gradient-to-br from-artisan-50 to-white rounded-2xl">
      <div className="max-w-4xl mx-auto px-4">
        <div className="flex justify-center mb-6">
          <div className="inline-flex items-center space-x-2 bg-artisan-100 text-artisan-700 px-4 py-2 rounded-full text-sm font-medium">
            <Sparkles className="w-4 h-4" />
            <span>AI-Powered Craft Descriptions</span>
          </div>
        </div>
        
        <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
          Showcase Your
          <span className="text-artisan-600"> Craft</span>
        </h1>
        
        <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
          Upload your craft photos and let AI generate beautiful descriptions and tags automatically. 
          Connect with fellow artisans and showcase your unique creations.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/upload"
            className="inline-flex items-center space-x-2 btn-primary text-lg px-8 py-3"
          >
            <span>Start Creating</span>
            <ArrowRight className="w-5 h-5" />
          </Link>
          
          <Link
            href="/crafts"
            className="inline-flex items-center space-x-2 btn-secondary text-lg px-8 py-3"
          >
            <span>Explore Crafts</span>
          </Link>
        </div>
        
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
          <div className="space-y-2">
            <div className="w-12 h-12 bg-artisan-100 rounded-lg flex items-center justify-center mx-auto">
              <Sparkles className="w-6 h-6 text-artisan-600" />
            </div>
            <h3 className="font-semibold text-gray-900">AI Descriptions</h3>
            <p className="text-gray-600 text-sm">
              Automatically generate detailed descriptions and tags for your crafts
            </p>
          </div>
          
          <div className="space-y-2">
            <div className="w-12 h-12 bg-artisan-100 rounded-lg flex items-center justify-center mx-auto">
              <svg className="w-6 h-6 text-artisan-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </div>
            <h3 className="font-semibold text-gray-900">Showcase</h3>
            <p className="text-gray-600 text-sm">
              Create beautiful profiles and galleries to showcase your work
            </p>
          </div>
          
          <div className="space-y-2">
            <div className="w-12 h-12 bg-artisan-100 rounded-lg flex items-center justify-center mx-auto">
              <svg className="w-6 h-6 text-artisan-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <h3 className="font-semibold text-gray-900">Community</h3>
            <p className="text-gray-600 text-sm">
              Connect with fellow artisans and discover amazing crafts
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
