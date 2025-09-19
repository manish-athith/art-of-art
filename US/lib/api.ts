/**
 * API utilities for communicating with Cloud Functions
 * Handles AI image analysis and craft data management
 */

import { CloudFunctionResponse, AIImageAnalysis } from '@/types';

const CLOUD_FUNCTION_URL = process.env.NEXT_PUBLIC_CLOUD_FUNCTION_URL;

export const analyzeCraftImage = async (
  imageUrl: string,
  artisanId: string
): Promise<AIImageAnalysis> => {
  if (!CLOUD_FUNCTION_URL) {
    throw new Error('Cloud Function URL not configured');
  }

  try {
    const response = await fetch(CLOUD_FUNCTION_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        imageUrl,
        artisanId,
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result: CloudFunctionResponse = await response.json();
    
    if (!result.success || !result.data) {
      throw new Error(result.error || 'Analysis failed');
    }

    return result.data;
  } catch (error) {
    console.error('Error analyzing image:', error);
    throw error;
  }
};
