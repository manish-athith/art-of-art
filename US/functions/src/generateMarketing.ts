/**
 * Firebase Cloud Function for generating marketing content
 * 
 * Generates marketing captions and hashtags for craft items using Vertex AI (Gemini)
 * 
 * Environment Variables:
 * - PROJECT_ID: Google Cloud Project ID
 * - LOCATION: Vertex AI region (e.g., "us-central1")
 * - MODEL_ID: Gemini model ID (e.g., "gemini-1.5-pro")
 * 
 * Usage from frontend:
 * ```typescript
 * import { getFunctions, httpsCallable } from 'firebase/functions'
 * 
 * const functions = getFunctions()
 * const generateMarketing = httpsCallable(functions, 'generateMarketing')
 * 
 * try {
 *   const result = await generateMarketing({ craftId: 'your-craft-id' })
 *   console.log(result.data) // { captions: [...], hashtags: [...] }
 * } catch (error) {
 *   console.error('Error:', error)
 * }
 * ```
 */

import { onCall, HttpsError } from 'firebase-functions/v2/https'
import { getFirestore, FieldValue } from 'firebase-admin/firestore'
import { getAuth } from 'firebase-admin/auth'
import { VertexAI } from '@google-cloud/aiplatform'

// Initialize Firebase Admin
const db = getFirestore()
const auth = getAuth()

// Initialize Vertex AI
const vertexAI = new VertexAI({
  project: process.env.PROJECT_ID || 'your-project-id',
  location: process.env.LOCATION || 'us-central1',
})

const model = vertexAI.getGenerativeModel({
  model: process.env.MODEL_ID || 'gemini-1.5-pro',
})

interface GenerateMarketingRequest {
  craftId: string
}

interface GenerateMarketingResponse {
  captions: string[]
  hashtags: string[]
  success: boolean
  error?: string
}

interface CraftDocument {
  id: string
  title: string
  description?: string
  tags?: string[]
  ownerId: string
  imageUrl?: string
}

interface OwnerProfile {
  displayName?: string
  bio?: string
  location?: string
}

/**
 * Cloud Function to generate marketing content for a craft
 * 
 * @param data - Request data containing craftId
 * @param context - Firebase Functions context with auth info
 * @returns Marketing captions and hashtags
 */
export const generateMarketing = onCall(
  {
    region: process.env.LOCATION || 'us-central1',
    cors: true,
  },
  async (request): Promise<GenerateMarketingResponse> => {
    const { craftId } = request.data as GenerateMarketingRequest
    const { auth: user } = request

    // Validate authentication
    if (!user) {
      throw new HttpsError('unauthenticated', 'User must be authenticated to generate marketing content')
    }

    // Validate input
    if (!craftId || typeof craftId !== 'string') {
      throw new HttpsError('invalid-argument', 'craftId is required and must be a string')
    }

    try {
      console.log(`Generating marketing content for craft ${craftId} by user ${user.uid}`)

      // Step 1: Fetch craft document from Firestore
      const craftDoc = await db.collection('crafts').doc(craftId).get()
      
      if (!craftDoc.exists) {
        throw new HttpsError('not-found', 'Craft not found')
      }

      const craftData = craftDoc.data() as CraftDocument

      // Step 2: Verify user owns the craft
      if (craftData.ownerId !== user.uid) {
        throw new HttpsError('permission-denied', 'You can only generate marketing for your own crafts')
      }

      // Step 3: Fetch owner profile for additional context
      let ownerProfile: OwnerProfile = {}
      try {
        const ownerDoc = await db.collection('artisans').doc(craftData.ownerId).get()
        if (ownerDoc.exists) {
          const ownerData = ownerDoc.data()
          ownerProfile = {
            displayName: ownerData?.displayName,
            bio: ownerData?.bio,
            location: ownerData?.location
          }
        }
      } catch (profileError) {
        console.warn('Could not fetch owner profile:', profileError)
        // Continue without profile data
      }

      // Step 4: Generate marketing content using Vertex AI
      const prompt = generateMarketingPrompt(craftData, ownerProfile)
      
      const result = await model.generateContent([
        {
          text: prompt,
        },
      ])

      const response = await result.response
      const text = response.text()

      // Step 5: Parse AI response
      let marketingContent: { captions: string[], hashtags: string[] }
      
      try {
        const jsonMatch = text.match(/\{[\s\S]*\}/)
        if (jsonMatch) {
          marketingContent = JSON.parse(jsonMatch[0])
        } else {
          throw new Error('No JSON found in response')
        }
      } catch (parseError) {
        console.error('Failed to parse AI response:', parseError)
        // Fallback: generate basic content
        marketingContent = generateFallbackContent(craftData)
      }

      // Step 6: Save to Firestore
      await db.collection('crafts').doc(craftId).update({
        'marketing.captions': marketingContent.captions,
        'marketing.hashtags': marketingContent.hashtags,
        'marketing.generatedAt': FieldValue.serverTimestamp(),
        'marketing.generatedBy': user.uid
      })

      console.log(`Marketing content generated successfully for craft ${craftId}`)

      return {
        captions: marketingContent.captions,
        hashtags: marketingContent.hashtags,
        success: true
      }

    } catch (error) {
      console.error('Error generating marketing content:', error)
      
      if (error instanceof HttpsError) {
        throw error
      }
      
      throw new HttpsError('internal', `Failed to generate marketing content: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }
)

/**
 * Generate prompt for marketing content generation
 */
function generateMarketingPrompt(craft: CraftDocument, owner: OwnerProfile): string {
  const ownerContext = owner.displayName ? `\nArtisan: ${owner.displayName}` : ''
  const bioContext = owner.bio ? `\nArtisan Bio: ${owner.bio}` : ''
  const locationContext = owner.location ? `\nLocation: ${owner.location}` : ''
  
  return `
You are a marketing expert specializing in handcrafted artisan products. Generate compelling marketing content for this craft item.

Craft Details:
- Title: ${craft.title}
- Description: ${craft.description || 'No description available'}
- Tags: ${craft.tags?.join(', ') || 'No tags available'}
- Image URL: ${craft.imageUrl || 'No image available'}
${ownerContext}${bioContext}${locationContext}

Generate marketing content that includes:

1. CAPTIONS (3 different options, 30-60 words each):
   - Social media post captions for Instagram, Facebook, TikTok
   - Product listing descriptions for Etsy, marketplace platforms
   - Email marketing content for newsletters

2. HASHTAGS (10-15 relevant hashtags):
   - Mix of popular and niche hashtags
   - Include craft-specific, material-specific, and general artisan hashtags
   - Ensure hashtags are relevant to the craft and target audience

Each caption should:
- Highlight unique qualities and craftsmanship
- Appeal to potential buyers emotionally
- Include a subtle call-to-action
- Be ready to use without modification
- Match the artisan's style and brand

Return your response as JSON:
{
  "captions": [
    "First caption here...",
    "Second caption here...",
    "Third caption here..."
  ],
  "hashtags": [
    "#handmade",
    "#artisan",
    "#craft",
    "#unique",
    "#localartist",
    "#supportlocal",
    "#custommade",
    "#qualitycraftsmanship",
    "#oneofakind",
    "#handcrafted",
    "#artisanmade",
    "#creative",
    "#beautiful",
    "#special",
    "#gift"
  ]
}
`
}

/**
 * Generate fallback marketing content if AI fails
 */
function generateFallbackContent(craft: CraftDocument): { captions: string[], hashtags: string[] } {
  const baseHashtags = [
    '#handmade',
    '#artisan',
    '#craft',
    '#unique',
    '#localartist',
    '#supportlocal',
    '#custommade',
    '#qualitycraftsmanship',
    '#oneofakind',
    '#handcrafted'
  ]

  const craftSpecificHashtags = craft.tags?.map(tag => `#${tag.toLowerCase().replace(/\s+/g, '')}`) || []
  const allHashtags = [...baseHashtags, ...craftSpecificHashtags].slice(0, 15)

  return {
    captions: [
      `Discover this beautiful ${craft.title.toLowerCase()} - a unique handcrafted piece that adds character and warmth to any space. Made with care and attention to detail.`,
      `Handcrafted with love, this ${craft.title.toLowerCase()} combines traditional techniques with modern appeal. Perfect for those who appreciate quality craftsmanship and unique design.`,
      `Transform your space with this stunning ${craft.title.toLowerCase()}. Each piece tells a story and brings a touch of artisan beauty to your home.`
    ],
    hashtags: allHashtags
  }
}

// TODO: Add additional features:
// - A/B testing for different marketing approaches
// - Analytics tracking for marketing performance
// - Bulk generation for multiple crafts
// - Custom prompt templates based on craft category
// - Integration with social media scheduling tools
