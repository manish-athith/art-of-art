/**
 * Navigation component
 * Displays navigation based on authentication state
 */

'use client';

import { useAuth } from './AuthProvider';
import { AuthModal } from './AuthModal';
import { useState } from 'react';
import Link from 'next/link';
import { User, Plus, LogOut } from 'lucide-react';

export function Navigation() {
  const { user, signOut } = useAuth();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');

  const handleSignOut = async () => {
    const { error } = await signOut();
    if (error) {
      console.error('Sign out error:', error);
    }
  };

  return (
    <>
      <nav className="flex items-center space-x-4">
        {user ? (
          <>
            <Link
              href="/upload"
              className="flex items-center space-x-2 text-gray-700 hover:text-artisan-600 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Upload Craft</span>
            </Link>
            <Link
              href={`/artisan/${user.uid}`}
              className="flex items-center space-x-2 text-gray-700 hover:text-artisan-600 transition-colors"
            >
              <User className="w-4 h-4" />
              <span>My Profile</span>
            </Link>
            <button
              onClick={handleSignOut}
              className="flex items-center space-x-2 text-gray-700 hover:text-red-600 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </>
        ) : (
          <>
            <button
              onClick={() => {
                setAuthMode('signin');
                setShowAuthModal(true);
              }}
              className="btn-secondary"
            >
              Sign In
            </button>
            <button
              onClick={() => {
                setAuthMode('signup');
                setShowAuthModal(true);
              }}
              className="btn-primary"
            >
              Sign Up
            </button>
          </>
        )}
      </nav>

      {showAuthModal && (
        <AuthModal
          mode={authMode}
          onClose={() => setShowAuthModal(false)}
          onSwitchMode={(mode) => setAuthMode(mode)}
        />
      )}
    </>
  );
}
