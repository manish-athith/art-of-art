/**
 * Firebase Cloud Functions for Artisan Hub
 * Handles AI image analysis using Google Cloud Vision and Vertex AI (Gemini)
 * 
 * Environment variables required:
 * - GCP_PROJECT_ID: Your Google Cloud Project ID
 * - GCP_REGION: Your preferred region (e.g., us-central1)
 * - VERTEX_AI_MODEL: Gemini model name (e.g., gemini-1.5-flash)
 * - VISION_API_MODEL: Vision API model (e.g., vision-1.0)
 */

const functions = require('firebase-functions');
const { onRequest } = require('firebase-functions/v2/https');
const { initializeApp } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');
const { Storage } = require('@google-cloud/storage');
const vision = require('@google-cloud/vision');
const { VertexAI } = require('@google-cloud/vertexai');

// Initialize Firebase Admin
initializeApp();
const db = getFirestore();
const storage = new Storage();
const visionClient = new vision.ImageAnnotatorClient();

// Initialize Vertex AI
const vertexAI = new VertexAI({
  project: process.env.GCP_PROJECT_ID || 'your-project-id',
  location: process.env.GCP_REGION || 'us-central1',
});

const model = vertexAI.getGenerativeModel({
  model: process.env.VERTEX_AI_MODEL || 'gemini-1.5-flash',
});

/**
 * Analyze craft image using Google Cloud Vision and Vertex AI
 * POST /analyzeCraftImage
 * Body: { imageUrl: string, artisanId: string }
 */
exports.analyzeCraftImage = onRequest(
  {
    cors: true,
    region: process.env.GCP_REGION || 'us-central1',
  },
  async (req, res) => {
    // Set CORS headers
    res.set('Access-Control-Allow-Origin', '*');
    res.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.set('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
      res.status(204).send('');
      return;
    }

    if (req.method !== 'POST') {
      res.status(405).json({ success: false, error: 'Method not allowed' });
      return;
    }

    try {
      const { imageUrl, artisanId } = req.body;

      if (!imageUrl || !artisanId) {
        res.status(400).json({
          success: false,
          error: 'Missing required fields: imageUrl and artisanId',
        });
        return;
      }

      console.log(`Analyzing image for artisan ${artisanId}: ${imageUrl}`);

      // Step 1: Analyze image with Google Cloud Vision API
      const visionResults = await analyzeWithVisionAPI(imageUrl);
      console.log('Vision API results:', visionResults);

      // Step 2: Generate description and tags with Vertex AI (Gemini)
      const aiAnalysis = await generateDescriptionWithGemini(imageUrl, visionResults);
      console.log('Gemini analysis results:', aiAnalysis);

      // Step 3: Save analysis to Firestore (optional)
      await saveAnalysisToFirestore(artisanId, imageUrl, aiAnalysis);

      res.status(200).json({
        success: true,
        data: aiAnalysis,
      });
    } catch (error) {
      console.error('Error analyzing image:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Internal server error',
      });
    }
  }
);

/**
 * Analyze image using Google Cloud Vision API
 */
async function analyzeWithVisionAPI(imageUrl) {
  try {
    const [result] = await visionClient.annotateImage({
      image: { source: { imageUri: imageUrl } },
      features: [
        { type: 'LABEL_DETECTION', maxResults: 10 },
        { type: 'OBJECT_LOCALIZATION', maxResults: 10 },
        { type: 'TEXT_DETECTION', maxResults: 5 },
        { type: 'WEB_DETECTION', maxResults: 5 },
      ],
    });

    const labels = result.labelAnnotations?.map(label => ({
      description: label.description,
      score: label.score,
    })) || [];

    const objects = result.localizedObjectAnnotations?.map(obj => ({
      name: obj.name,
      score: obj.score,
    })) || [];

    const text = result.textAnnotations?.map(annotation => annotation.description) || [];

    const webEntities = result.webDetection?.webEntities?.map(entity => ({
      description: entity.description,
      score: entity.score,
    })) || [];

    return {
      labels,
      objects,
      text,
      webEntities,
    };
  } catch (error) {
    console.error('Vision API error:', error);
    throw new Error('Failed to analyze image with Vision API');
  }
}

/**
 * Generate description and tags using Vertex AI (Gemini)
 */
async function generateDescriptionWithGemini(imageUrl, visionResults) {
  try {
    const prompt = `
You are an expert craft and artisan specialist. Analyze this craft image and provide a detailed description and relevant tags.

Image Analysis Results:
- Labels: ${visionResults.labels.map(l => l.description).join(', ')}
- Objects: ${visionResults.objects.map(o => o.name).join(', ')}
- Text found: ${visionResults.text.join(', ')}
- Web entities: ${visionResults.webEntities.map(e => e.description).join(', ')}

Please provide:
1. A detailed, engaging description of the craft (2-3 sentences)
2. 5-8 relevant tags (single words or short phrases)
3. Materials that might be used (if identifiable)
4. Techniques that might be involved (if identifiable)

Format your response as JSON:
{
  "description": "Detailed description here",
  "tags": ["tag1", "tag2", "tag3"],
  "materials": ["material1", "material2"],
  "techniques": ["technique1", "technique2"]
}

Focus on:
- Craft type and style
- Visual characteristics
- Potential materials and techniques
- Artistic or cultural significance
- Quality and craftsmanship aspects
`;

    const result = await model.generateContent([
      {
        inlineData: {
          mimeType: 'image/jpeg',
          data: await getImageData(imageUrl),
        },
      },
      {
        text: prompt,
      },
    ]);

    const response = await result.response;
    const text = response.text();

    // Try to parse JSON from the response
    try {
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
    } catch (parseError) {
      console.error('Failed to parse JSON from Gemini response:', parseError);
    }

    // Fallback: return structured data from text
    return {
      description: text.substring(0, 200) + '...',
      tags: visionResults.labels.slice(0, 6).map(l => l.description.toLowerCase()),
      materials: visionResults.objects.slice(0, 3).map(o => o.name.toLowerCase()),
      techniques: [],
    };
  } catch (error) {
    console.error('Gemini API error:', error);
    throw new Error('Failed to generate description with Gemini');
  }
}

/**
 * Get image data from URL
 */
async function getImageData(imageUrl) {
  try {
    const response = await fetch(imageUrl);
    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    return buffer.toString('base64');
  } catch (error) {
    console.error('Error fetching image:', error);
    throw new Error('Failed to fetch image data');
  }
}

/**
 * Save analysis results to Firestore
 */
async function saveAnalysisToFirestore(artisanId, imageUrl, analysis) {
  try {
    await db.collection('ai_analyses').add({
      artisanId,
      imageUrl,
      analysis,
      createdAt: new Date(),
    });
    console.log('Analysis saved to Firestore');
  } catch (error) {
    console.error('Error saving to Firestore:', error);
    // Don't throw error here as it's not critical
  }
}
