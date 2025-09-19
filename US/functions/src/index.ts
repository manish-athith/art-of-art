/**
 * Firebase Cloud Function for AI-powered craft image analysis
 * 
 * Triggered when a new image is uploaded to Firebase Storage under 'crafts/'
 * Uses Google Cloud Vision API and Vertex AI (Gemini) to generate descriptions and tags
 * 
 * Deployment:
 * 1. Set up Application Default Credentials: gcloud auth application-default login
 * 2. Set environment variables: firebase functions:config:set project_id="..." location="..." vertex_model_id="..." firestore_collection="crafts"
 * 3. Deploy: firebase deploy --only functions
 */

import { onFinalize } from 'firebase-functions/v2/storage'
import { onDocumentCreated } from 'firebase-functions/v2/firestore'
import { initializeApp } from 'firebase-admin/app'
import { getFirestore, FieldValue } from 'firebase-admin/firestore'
import { ImageAnnotatorClient } from '@google-cloud/vision'
import { VertexAI } from '@google-cloud/aiplatform'

// Initialize Firebase Admin
initializeApp()
const db = getFirestore()

// Initialize Google Cloud clients
const visionClient = new ImageAnnotatorClient()
const vertexAI = new VertexAI({
  project: process.env.PROJECT_ID || 'your-project-id',
  location: process.env.LOCATION || 'us-central1',
})

const model = vertexAI.getGenerativeModel({
  model: process.env.VERTEX_MODEL_ID || 'gemini-1.5-pro',
})

const FIRESTORE_COLLECTION = process.env.FIRESTORE_COLLECTION || 'crafts'

/**
 * Main Cloud Function triggered when a craft image is uploaded
 */
export const processCraftImage = onFinalize(async (event) => {
  const { name: fileName, bucket } = event.data
  
  console.log(`Processing craft image: ${fileName} from bucket: ${bucket}`)
  
  // Only process files in the crafts/ directory
  if (!fileName.startsWith('crafts/')) {
    console.log('File not in crafts/ directory, skipping processing')
    return
  }

  const storagePath = fileName
  const imageUri = `gs://${bucket}/${fileName}`

  try {
    // Step 1: Analyze image with Google Cloud Vision API
    console.log('Analyzing image with Vision API...')
    const visionResults = await analyzeImageWithVision(imageUri)
    console.log('Vision analysis complete:', visionResults)

    // Step 2: Generate AI description using Vertex AI
    console.log('Generating AI description with Vertex AI...')
    const aiResults = await generateCraftDescription(visionResults, fileName)
    console.log('AI description generated:', aiResults)

    // Step 3: Update Firestore document
    console.log('Updating Firestore document...')
    await updateCraftDocument(storagePath, aiResults)
    console.log('Document updated successfully')

  } catch (error) {
    console.error('Error processing craft image:', error)
    await handleProcessingError(storagePath, error)
  }
})

/**
 * Analyze image using Google Cloud Vision API
 * @param imageUri - GCS URI of the image
 * @returns Vision analysis results
 */
async function analyzeImageWithVision(imageUri: string) {
  try {
    const [labelResult, textResult, safeSearchResult] = await Promise.all([
      visionClient.labelDetection({ image: { source: { imageUri } } }),
      visionClient.textDetection({ image: { source: { imageUri } } }),
      visionClient.safeSearchDetection({ image: { source: { imageUri } } })
    ])

    const labels = labelResult[0].labelAnnotations?.map(label => ({
      description: label.description,
      score: label.score,
    })) || []

    const text = textResult[0].textAnnotations?.map(annotation => annotation.description) || []

    const safeSearch = safeSearchResult[0].safeSearchAnnotation

    return {
      labels,
      text,
      safeSearch: {
        adult: safeSearch?.adult,
        violence: safeSearch?.violence,
        racy: safeSearch?.racy,
        spoof: safeSearch?.spoof,
        medical: safeSearch?.medical,
      }
    }
  } catch (error) {
    console.error('Vision API error:', error)
    throw new Error(`Vision API failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
  }
}

/**
 * Generate craft description using Vertex AI (Gemini)
 * @param visionResults - Results from Vision API
 * @param fileName - Original filename
 * @returns AI-generated description, tags, and marketing copy
 */
async function generateCraftDescription(visionResults: any, fileName: string) {
  try {
    const prompt = generatePrompt(visionResults, fileName)
    
    const result = await model.generateContent([
      {
        text: prompt,
      },
    ])

    const response = await result.response
    const text = response.text()

    // Parse JSON response
    try {
      const jsonMatch = text.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0])
      }
    } catch (parseError) {
      console.error('Failed to parse JSON from Gemini response:', parseError)
    }

    // Fallback: return structured data from text
    return {
      description: text.substring(0, 200) + '...',
      tags: visionResults.labels.slice(0, 8).map((label: any) => label.description.toLowerCase()),
      marketing: [text.substring(0, 50) + '...']
    }
  } catch (error) {
    console.error('Vertex AI error:', error)
    throw new Error(`AI generation failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
  }
}

/**
 * Generate prompt for Vertex AI based on vision analysis
 * @param visionResults - Results from Vision API
 * @param fileName - Original filename
 * @returns Formatted prompt string
 */
function generatePrompt(visionResults: any, fileName: string): string {
  const { labels, text, safeSearch } = visionResults
  
  const topLabels = labels
    .filter((label: any) => label.score > 0.7)
    .map((label: any) => label.description)
    .slice(0, 10)
    .join(', ')

  const detectedText = text.slice(0, 5).join(', ')

  return `
You are an expert craft and artisan specialist. Analyze this craft image and provide a detailed description and relevant tags.

Image Analysis Results:
- Labels: ${topLabels}
- Text found: ${detectedText}
- File: ${fileName}

Please provide a JSON response with:
1. "description": A short, engaging description (1-3 sentences) highlighting the craft's unique features, materials, and craftsmanship
2. "tags": An array of 6-10 relevant tags (single words or short phrases) that would help users find this craft
3. "marketing": An array of 2-3 short marketing captions (30-50 words each) for social media or product listings

Focus on:
- Craft type and artistic style
- Materials and techniques used
- Quality and craftsmanship aspects
- Unique selling points
- Target audience appeal

Return only valid JSON in this format:
{
  "description": "Beautiful hand-carved wooden bowl with intricate grain patterns...",
  "tags": ["wood", "handmade", "bowl", "carving", "kitchen", "artisan"],
  "marketing": [
    "Handcrafted wooden bowl perfect for your kitchen. Each piece is unique with natural grain patterns.",
    "Artisan-made wooden bowl combining functionality with beauty. Great gift for home decor lovers."
  ]
}
`
}

/**
 * Update Firestore document with AI results
 * @param storagePath - Storage path of the uploaded image
 * @param aiResults - AI-generated description, tags, and marketing copy
 */
async function updateCraftDocument(storagePath: string, aiResults: any) {
  try {
    // Query for document with matching storagePath
    const craftsRef = db.collection(FIRESTORE_COLLECTION)
    const querySnapshot = await craftsRef.where('storagePath', '==', storagePath).get()

    if (querySnapshot.empty) {
      throw new Error(`No document found with storagePath: ${storagePath}`)
    }

    const doc = querySnapshot.docs[0]
    const updateData = {
      description: aiResults.description || null,
      tags: aiResults.tags || [],
      marketingSuggestion: aiResults.marketing || [],
      status: 'completed',
      processedAt: FieldValue.serverTimestamp(),
    }

    await doc.ref.update(updateData)
    console.log(`Document ${doc.id} updated successfully`)
  } catch (error) {
    console.error('Error updating Firestore document:', error)
    throw error
  }
}

/**
 * Handle processing errors by updating document status
 * @param storagePath - Storage path of the uploaded image
 * @param error - Error that occurred during processing
 */
async function handleProcessingError(storagePath: string, error: any) {
  try {
    const craftsRef = db.collection(FIRESTORE_COLLECTION)
    const querySnapshot = await craftsRef.where('storagePath', '==', storagePath).get()

    if (!querySnapshot.empty) {
      const doc = querySnapshot.docs[0]
      await doc.ref.update({
        status: 'error',
        errorMessage: error instanceof Error ? error.message : 'Unknown error occurred',
        processedAt: FieldValue.serverTimestamp(),
      })
      console.log(`Document ${doc.id} marked as error`)
    }
  } catch (updateError) {
    console.error('Error updating document with error status:', updateError)
  }
}

/**
 * Alternative trigger: Process when a new craft document is created
 * This can be used as a backup or alternative to the storage trigger
 */
export const processNewCraft = onDocumentCreated(
  `${FIRESTORE_COLLECTION}/{craftId}`,
  async (event) => {
    const craftData = event.data?.data()
    const craftId = event.params.craftId

    // Only process if status is 'processing' and has storagePath
    if (craftData?.status === 'processing' && craftData?.storagePath) {
      console.log(`Processing new craft document: ${craftId}`)
      
      try {
        const imageUri = `gs://${process.env.STORAGE_BUCKET || 'your-bucket'}/${craftData.storagePath}`
        const visionResults = await analyzeImageWithVision(imageUri)
        const aiResults = await generateCraftDescription(visionResults, craftData.storagePath)
        await updateCraftDocument(craftData.storagePath, aiResults)
      } catch (error) {
        console.error('Error processing new craft:', error)
        await handleProcessingError(craftData.storagePath, error)
      }
    }
  }
)

// Export marketing generation function
export { generateMarketing } from './generateMarketing'

// TODO: Add additional helper functions:
// - retryFailedProcessing(craftId: string) - Retry failed processing
// - batchProcessImages(imagePaths: string[]) - Process multiple images
// - validateImageSafety(safeSearch: any) - Check if image is safe for processing
// - generateCraftCategories(labels: any[]) - Categorize crafts automatically
