/**
 * Authentication context provider
 * Manages user authentication state and provides auth methods
 */

'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChange, signIn, signUp, signOutUser } from '@/lib/auth';
import { AuthUser } from '@/types';
import { Navigation } from './Navigation';

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ user: any; error: string | null }>;
  signUp: (email: string, password: string, displayName: string) => Promise<{ user: any; error: string | null }>;
  signOut: () => Promise<{ error: string | null }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChange((user) => {
      setUser(user);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleSignIn = async (email: string, password: string) => {
    return await signIn(email, password);
  };

  const handleSignUp = async (email: string, password: string, displayName: string) => {
    return await signUp(email, password, displayName);
  };

  const handleSignOut = async () => {
    return await signOutUser();
  };

  const value = {
    user,
    loading,
    signIn: handleSignIn,
    signUp: handleSignUp,
    signOut: handleSignOut,
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-artisan-600"></div>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={value}>
      <Navigation />
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
