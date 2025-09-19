# Artisan Hub Cloud Functions

AI-powered craft image analysis using Google Cloud Vision API and Vertex AI (Gemini).

## Overview

This Cloud Function automatically processes uploaded craft images to generate:
- Detailed descriptions
- Relevant tags
- Marketing captions
- Quality analysis

## Prerequisites

1. **Google Cloud Project** with billing enabled
2. **Firebase Project** linked to Google Cloud
3. **Required APIs enabled**:
   - Cloud Vision API
   - Vertex AI API
   - Cloud Storage API
   - Firestore API

## Setup

### 1. Install Dependencies

```bash
cd functions
npm install
```

### 2. Set Up Application Default Credentials

```bash
# Option 1: Use your user account (for development)
gcloud auth application-default login

# Option 2: Use service account (for production)
# Download service account key and set environment variable
export GOOGLE_APPLICATION_CREDENTIALS="path/to/service-account-key.json"
```

### 3. Configure Environment Variables

```bash
# Set Firebase Functions configuration
firebase functions:config:set project_id="your-project-id"
firebase functions:config:set location="us-central1"
firebase functions:config:set vertex_model_id="gemini-1.5-pro"
firebase functions:config:set firestore_collection="crafts"
firebase functions:config:set storage_bucket="your-project-id.appspot.com"
```

### 4. Build and Deploy

```bash
# Build TypeScript
npm run build

# Deploy to Firebase
firebase deploy --only functions
```

## Functions

### `processCraftImage`

**Trigger**: Firebase Storage `onFinalize`  
**Path**: `crafts/{uid}/{filename}`

Processes uploaded craft images:
1. Analyzes image with Google Cloud Vision API
2. Generates description using Vertex AI (Gemini)
3. Updates Firestore document with results

### `processNewCraft`

**Trigger**: Firestore document creation  
**Collection**: `crafts`

Alternative trigger for processing new craft documents.

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PROJECT_ID` | Google Cloud Project ID | `your-project-id` |
| `LOCATION` | Vertex AI region | `us-central1` |
| `VERTEX_MODEL_ID` | Gemini model ID | `gemini-1.5-pro` |
| `FIRESTORE_COLLECTION` | Firestore collection name | `crafts` |
| `STORAGE_BUCKET` | Firebase Storage bucket | `your-project-id.appspot.com` |

## Development

### Local Testing

```bash
# Start Firebase emulators
npm run serve

# Run tests
npm test

# Watch mode for tests
npm run test:watch
```

### Logs

```bash
# View function logs
firebase functions:log

# View logs for specific function
firebase functions:log --only processCraftImage
```

## Error Handling

The function includes comprehensive error handling:

- **Vision API failures**: Logs error and marks document as failed
- **Vertex AI failures**: Falls back to basic description generation
- **Firestore errors**: Retries with exponential backoff
- **Invalid images**: Skips processing and logs warning

## Monitoring

Monitor function performance in:
- Firebase Console → Functions
- Google Cloud Console → Cloud Functions
- Google Cloud Console → Logging

## Troubleshooting

### Common Issues

1. **Permission denied**: Ensure Application Default Credentials are set
2. **API not enabled**: Enable required APIs in Google Cloud Console
3. **Quota exceeded**: Check API quotas and billing
4. **Function timeout**: Increase timeout in `firebase.json`

### Debug Commands

```bash
# Check function status
firebase functions:list

# View function details
firebase functions:describe processCraftImage

# Test function locally
firebase functions:shell
```

## Security

- No secrets stored in code
- Uses Application Default Credentials
- Firestore security rules apply
- Storage access controlled by Firebase rules

## Cost Optimization

- Functions only run when images are uploaded
- Vision API charges per image
- Vertex AI charges per token
- Firestore charges per read/write operation

## Support

For issues and questions:
1. Check Firebase Console logs
2. Review Google Cloud Console metrics
3. Check API quotas and billing
4. Contact support with function logs
