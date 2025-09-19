/**
 * Custom hook for managing user authentication state
 * Provides user data, loading state, and sign out functionality
 */

import { useState, useEffect } from 'react'
import { User, onAuthStateChanged, signOut as firebaseSignOut } from 'firebase/auth'
import { auth } from '@/lib/firebaseClient'

interface UseUserReturn {
  user: User | null
  loading: boolean
  signOut: () => Promise<void>
}

export function useUser(): UseUserReturn {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Set up auth state listener
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user)
      setLoading(false)
    })

    // Cleanup listener on unmount
    return () => unsubscribe()
  }, [])

  const signOut = async (): Promise<void> => {
    try {
      await firebaseSignOut(auth)
      // User state will be updated automatically via onAuthStateChanged
    } catch (error) {
      console.error('Error signing out:', error)
      throw error
    }
  }

  return {
    user,
    loading,
    signOut
  }
}

// TODO: Add additional user management features:
// - User profile data fetching from Firestore
// - Profile update functionality
// - User preferences management
// - Account deletion functionality
// - Email verification status
// - User role/permissions management
