/**
 * Unit tests for Cloud Functions
 * Tests helper functions and main processing logic
 */

import { describe, it, expect, jest, beforeEach } from '@jest/globals'

// Mock Firebase Admin
jest.mock('firebase-admin/app', () => ({
  initializeApp: jest.fn(),
}))

jest.mock('firebase-admin/firestore', () => ({
  getFirestore: jest.fn(() => ({
    collection: jest.fn(() => ({
      where: jest.fn(() => ({
        get: jest.fn(() => Promise.resolve({
          empty: false,
          docs: [{
            id: 'test-doc-id',
            ref: {
              update: jest.fn(() => Promise.resolve())
            }
          }]
        }))
      }))
    }))
  })),
  FieldValue: {
    serverTimestamp: jest.fn(() => 'mock-timestamp')
  }
}))

// Mock Google Cloud clients
jest.mock('@google-cloud/vision', () => ({
  ImageAnnotatorClient: jest.fn(() => ({
    labelDetection: jest.fn(() => Promise.resolve([{
      labelAnnotations: [
        { description: 'wood', score: 0.9 },
        { description: 'handmade', score: 0.8 },
        { description: 'bowl', score: 0.7 }
      ]
    }])),
    textDetection: jest.fn(() => Promise.resolve([{
      textAnnotations: [
        { description: 'Handmade Wood Bowl' }
      ]
    }])),
    safeSearchDetection: jest.fn(() => Promise.resolve([{
      safeSearchAnnotation: {
        adult: 'VERY_UNLIKELY',
        violence: 'VERY_UNLIKELY',
        racy: 'VERY_UNLIKELY',
        spoof: 'VERY_UNLIKELY',
        medical: 'VERY_UNLIKELY'
      }
    }]))
  }))
}))

jest.mock('@google-cloud/aiplatform', () => ({
  VertexAI: jest.fn(() => ({
    getGenerativeModel: jest.fn(() => ({
      generateContent: jest.fn(() => Promise.resolve({
        response: {
          text: jest.fn(() => JSON.stringify({
            description: 'Beautiful hand-carved wooden bowl with intricate grain patterns.',
            tags: ['wood', 'handmade', 'bowl', 'carving', 'kitchen', 'artisan'],
            marketing: [
              'Handcrafted wooden bowl perfect for your kitchen. Each piece is unique.',
              'Artisan-made wooden bowl combining functionality with beauty.'
            ]
          }))
        }
      }))
    }))
  }))
}))

// Import functions to test
import { generatePrompt } from '../index'

describe('Cloud Functions', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('generatePrompt', () => {
    it('should generate a proper prompt with vision results', () => {
      const visionResults = {
        labels: [
          { description: 'wood', score: 0.9 },
          { description: 'handmade', score: 0.8 },
          { description: 'bowl', score: 0.7 }
        ],
        text: ['Handmade Wood Bowl'],
        safeSearch: {
          adult: 'VERY_UNLIKELY',
          violence: 'VERY_UNLIKELY',
          racy: 'VERY_UNLIKELY',
          spoof: 'VERY_UNLIKELY',
          medical: 'VERY_UNLIKELY'
        }
      }

      const fileName = 'crafts/user123/1234567890_wooden_bowl.jpg'
      const prompt = generatePrompt(visionResults, fileName)

      expect(prompt).toContain('wood, handmade, bowl')
      expect(prompt).toContain('Handmade Wood Bowl')
      expect(prompt).toContain('1234567890_wooden_bowl.jpg')
      expect(prompt).toContain('JSON response')
      expect(prompt).toContain('description')
      expect(prompt).toContain('tags')
      expect(prompt).toContain('marketing')
    })

    it('should handle empty vision results', () => {
      const visionResults = {
        labels: [],
        text: [],
        safeSearch: {
          adult: 'VERY_UNLIKELY',
          violence: 'VERY_UNLIKELY',
          racy: 'VERY_UNLIKELY',
          spoof: 'VERY_UNLIKELY',
          medical: 'VERY_UNLIKELY'
        }
      }

      const fileName = 'crafts/user123/1234567890_unknown.jpg'
      const prompt = generatePrompt(visionResults, fileName)

      expect(prompt).toContain('Image Analysis Results:')
      expect(prompt).toContain('Labels:')
      expect(prompt).toContain('Text found:')
      expect(prompt).toContain('1234567890_unknown.jpg')
    })
  })

  describe('Error Handling', () => {
    it('should handle missing labels gracefully', () => {
      const visionResults = {
        labels: null,
        text: ['Some text'],
        safeSearch: {
          adult: 'VERY_UNLIKELY',
          violence: 'VERY_UNLIKELY',
          racy: 'VERY_UNLIKELY',
          spoof: 'VERY_UNLIKELY',
          medical: 'VERY_UNLIKELY'
        }
      }

      const fileName = 'crafts/user123/test.jpg'
      const prompt = generatePrompt(visionResults, fileName)

      expect(prompt).toContain('Labels:')
      expect(prompt).toContain('Some text')
    })
  })
})

// TODO: Add more comprehensive tests:
// - Integration tests with Firebase emulators
// - Error handling tests
// - Performance tests
// - Mock tests for external API calls
// - End-to-end workflow tests
