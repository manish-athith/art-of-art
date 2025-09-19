/**
 * API endpoint for generating marketing suggestions
 * Uses Vertex AI to generate marketing copy for crafts
 */

import { NextApiRequest, NextApiResponse } from 'next'
import { VertexAI } from '@google-cloud/aiplatform'

// Initialize Vertex AI
const vertexAI = new VertexAI({
  project: process.env.PROJECT_ID || 'your-project-id',
  location: process.env.LOCATION || 'us-central1',
})

const model = vertexAI.getGenerativeModel({
  model: process.env.VERTEX_MODEL_ID || 'gemini-1.5-pro',
})

interface GenerateMarketingRequest {
  craftId: string
  title: string
  description?: string
  tags?: string[]
}

interface GenerateMarketingResponse {
  marketing: string[]
  success: boolean
  error?: string
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<GenerateMarketingResponse>
) {
  // Only allow POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({
      success: false,
      error: 'Method not allowed'
    })
  }

  try {
    const { craftId, title, description, tags }: GenerateMarketingRequest = req.body

    // Validate required fields
    if (!craftId || !title) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: craftId and title'
      })
    }

    // Generate marketing suggestions using Vertex AI
    const prompt = generateMarketingPrompt(title, description, tags)
    
    const result = await model.generateContent([
      {
        text: prompt,
      },
    ])

    const response = await result.response
    const text = response.text()

    // Parse JSON response
    let marketingSuggestions: string[] = []
    try {
      const jsonMatch = text.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0])
        marketingSuggestions = parsed.marketing || []
      }
    } catch (parseError) {
      console.error('Failed to parse JSON from Gemini response:', parseError)
      // Fallback: extract suggestions from text
      marketingSuggestions = text
        .split('\n')
        .filter(line => line.trim().length > 10)
        .slice(0, 3)
        .map(line => line.replace(/^\d+\.\s*/, '').trim())
    }

    // Ensure we have at least 2 suggestions
    if (marketingSuggestions.length < 2) {
      marketingSuggestions = [
        `Discover this beautiful ${title.toLowerCase()} - a unique handcrafted piece that adds character to any space.`,
        `Handcrafted with care, this ${title.toLowerCase()} combines traditional techniques with modern appeal. Perfect for those who appreciate quality craftsmanship.`
      ]
    }

    return res.status(200).json({
      success: true,
      marketing: marketingSuggestions
    })

  } catch (error) {
    console.error('Error generating marketing suggestions:', error)
    return res.status(500).json({
      success: false,
      error: 'Failed to generate marketing suggestions'
    })
  }
}

/**
 * Generate prompt for marketing suggestions
 */
function generateMarketingPrompt(
  title: string, 
  description?: string, 
  tags?: string[]
): string {
  const descriptionText = description ? `Description: ${description}` : 'No description available'
  const tagsText = tags && tags.length > 0 ? tags.join(', ') : 'No tags available'

  return `
You are a marketing expert specializing in handcrafted artisan products. Generate 3 compelling marketing captions for this craft item.

Craft Details:
- Title: ${title}
- ${descriptionText}
- Tags: ${tagsText}

Generate 3 different marketing captions (30-50 words each) that would work well for:
1. Social media posts (Instagram, Facebook)
2. Product listings (Etsy, marketplace)
3. Email marketing campaigns

Each caption should:
- Highlight the unique qualities of the craft
- Appeal to potential buyers
- Use engaging, descriptive language
- Include a call-to-action or emotional appeal
- Be ready to use without modification

Return your response as JSON:
{
  "marketing": [
    "First marketing caption here...",
    "Second marketing caption here...",
    "Third marketing caption here..."
  ]
}
`
}
