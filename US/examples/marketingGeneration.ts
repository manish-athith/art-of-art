/**
 * Example usage of the generateMarketing Cloud Function
 * 
 * This file demonstrates how to call the marketing generation function
 * from various parts of your frontend application.
 */

import { httpsCallable } from 'firebase/functions'
import { functions } from '@/lib/firebaseClient'

// Example 1: Basic usage in a React component
export async function generateMarketingForCraft(craftId: string) {
  try {
    const generateMarketing = httpsCallable(functions, 'generateMarketing')
    
    const result = await generateMarketing({ craftId })
    const data = result.data as { captions: string[], hashtags: string[] }
    
    console.log('Generated captions:', data.captions)
    console.log('Generated hashtags:', data.hashtags)
    
    return data
  } catch (error) {
    console.error('Error generating marketing:', error)
    throw error
  }
}

// Example 2: Usage in a React hook
export function useMarketingGeneration() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const generateMarketing = async (craftId: string) => {
    setLoading(true)
    setError(null)

    try {
      const generateMarketingFn = httpsCallable(functions, 'generateMarketing')
      const result = await generateMarketingFn({ craftId })
      return result.data as { captions: string[], hashtags: string[] }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error'
      setError(errorMessage)
      throw err
    } finally {
      setLoading(false)
    }
  }

  return { generateMarketing, loading, error }
}

// Example 3: Batch generation for multiple crafts
export async function generateMarketingForMultipleCrafts(craftIds: string[]) {
  const results = []
  
  for (const craftId of craftIds) {
    try {
      const result = await generateMarketingForCraft(craftId)
      results.push({ craftId, success: true, data: result })
    } catch (error) {
      results.push({ craftId, success: false, error })
    }
  }
  
  return results
}

// Example 4: Error handling with retry logic
export async function generateMarketingWithRetry(
  craftId: string, 
  maxRetries: number = 3
): Promise<{ captions: string[], hashtags: string[] }> {
  let lastError: Error | null = null
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await generateMarketingForCraft(craftId)
    } catch (error) {
      lastError = error instanceof Error ? error : new Error('Unknown error')
      
      if (attempt === maxRetries) {
        throw lastError
      }
      
      // Wait before retry (exponential backoff)
      await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 1000))
    }
  }
  
  throw lastError
}

// Example 5: Integration with form submission
export async function handleCraftSubmission(craftData: any) {
  try {
    // First, create the craft document
    const craftId = await createCraftDocument(craftData)
    
    // Then, generate marketing content
    const marketing = await generateMarketingForCraft(craftId)
    
    // Update the craft with marketing content
    await updateCraftWithMarketing(craftId, marketing)
    
    return { craftId, marketing }
  } catch (error) {
    console.error('Error in craft submission:', error)
    throw error
  }
}

// Helper functions (these would be implemented elsewhere)
async function createCraftDocument(craftData: any): Promise<string> {
  // Implementation for creating craft document
  return 'mock-craft-id'
}

async function updateCraftWithMarketing(craftId: string, marketing: any) {
  // Implementation for updating craft with marketing
  console.log('Updating craft with marketing:', craftId, marketing)
}
