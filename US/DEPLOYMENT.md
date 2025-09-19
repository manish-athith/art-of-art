# Deployment Guide - Artisan Hub

This guide covers deploying the Artisan Hub application to production using Firebase Hosting and Cloud Functions.

## Prerequisites

- Firebase CLI installed (`npm install -g firebase-tools`)
- Google Cloud CLI installed (`gcloud`)
- Node.js 18+ installed
- Google Cloud Project with billing enabled
- Firebase project created

## Step 1: Google Cloud Setup

### 1.1 Enable Required APIs

```bash
# Enable required Google Cloud APIs
gcloud services enable vision.googleapis.com
gcloud services enable aiplatform.googleapis.com
gcloud services enable storage.googleapis.com
gcloud services enable firestore.googleapis.com
gcloud services enable firebase.googleapis.com
```

### 1.2 Set Up Application Default Credentials

```bash
# Authenticate with Google Cloud
gcloud auth login
gcloud auth application-default login

# Set your project ID
gcloud config set project YOUR_PROJECT_ID
```

### 1.3 Create Service Account (Optional - for CI/CD)

```bash
# Create service account for deployment
gcloud iam service-accounts create artisan-hub-deploy \
    --display-name="Artisan Hub Deploy"

# Grant necessary permissions
gcloud projects add-iam-policy-binding YOUR_PROJECT_ID \
    --member="serviceAccount:artisan-hub-deploy@YOUR_PROJECT_ID.iam.gserviceaccount.com" \
    --role="roles/firebase.admin"

# Create and download key
gcloud iam service-accounts keys create artisan-hub-key.json \
    --iam-account=artisan-hub-deploy@YOUR_PROJECT_ID.iam.gserviceaccount.com
```

## Step 2: Firebase Setup

### 2.1 Initialize Firebase

```bash
# Login to Firebase
firebase login

# Initialize Firebase in your project
firebase init
```

Select the following services:
- ✅ **Firestore**: Configure security rules and indexes
- ✅ **Functions**: Configure a Cloud Functions directory
- ✅ **Hosting**: Configure files for Firebase Hosting
- ✅ **Storage**: Configure a security rules file for Cloud Storage

### 2.2 Configure Firebase Services

1. **Firestore**: Use the provided `firestore.rules` and `firestore.indexes.json`
2. **Functions**: Use the `functions` directory
3. **Hosting**: Use `out` as public directory (Next.js static export)
4. **Storage**: Use the provided `storage.rules`

### 2.3 Set Environment Variables

```bash
# Set Cloud Function environment variables
firebase functions:config:set gcp.project_id="YOUR_PROJECT_ID"
firebase functions:config:set gcp.region="us-central1"
firebase functions:config:set vertex_ai.model="gemini-1.5-flash"
firebase functions:config:set vision_api.model="vision-1.0"
```

## Step 3: Frontend Configuration

### 3.1 Update Environment Variables

Create `.env.local` with your Firebase configuration:

```env
# Firebase Configuration
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key_here
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id

# Cloud Function URL (update after deploying functions)
NEXT_PUBLIC_CLOUD_FUNCTION_URL=https://us-central1-your-project-id.cloudfunctions.net/analyzeCraftImage
```

### 3.2 Configure Next.js for Static Export

Update `next.config.js` to enable static export:

```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  trailingSlash: true,
  images: {
    unoptimized: true,
    domains: ['firebasestorage.googleapis.com'],
  },
  // ... rest of your config
}
```

## Step 4: Deploy Cloud Functions

### 4.1 Install Dependencies

```bash
cd functions
npm install
cd ..
```

### 4.2 Deploy Functions

```bash
# Deploy Cloud Functions
firebase deploy --only functions

# Note the deployed function URL for your .env.local
```

### 4.3 Test Functions

```bash
# Test the function locally
firebase functions:shell

# In the shell:
analyzeCraftImage({imageUrl: "test-url", artisanId: "test-id"})
```

## Step 5: Deploy Frontend

### 5.1 Build and Export

```bash
# Install dependencies
npm install

# Build the application
npm run build

# The static files will be in the 'out' directory
```

### 5.2 Deploy to Firebase Hosting

```bash
# Deploy to Firebase Hosting
firebase deploy --only hosting
```

### 5.3 Update Cloud Function URL

After deployment, update your `.env.local` with the actual Cloud Function URL and rebuild:

```bash
# Update .env.local with actual function URL
# Then rebuild and redeploy
npm run build
firebase deploy --only hosting
```

## Step 6: Configure Firebase Services

### 6.1 Authentication Setup

1. Go to Firebase Console → Authentication
2. Enable Email/Password authentication
3. Configure authorized domains

### 6.2 Firestore Setup

1. Go to Firebase Console → Firestore Database
2. Create database in production mode
3. Deploy security rules: `firebase deploy --only firestore:rules`
4. Deploy indexes: `firebase deploy --only firestore:indexes`

### 6.3 Storage Setup

1. Go to Firebase Console → Storage
2. Create storage bucket
3. Deploy storage rules: `firebase deploy --only storage`

## Step 7: Production Environment Variables

### 7.1 Set Production Environment Variables

```bash
# Set production environment variables
firebase functions:config:set --project=YOUR_PROJECT_ID \
  gcp.project_id="YOUR_PROJECT_ID" \
  gcp.region="us-central1" \
  vertex_ai.model="gemini-1.5-flash" \
  vision_api.model="vision-1.0"
```

### 7.2 Deploy with Production Config

```bash
# Deploy everything to production
firebase deploy --project=YOUR_PROJECT_ID
```

## Step 8: Monitoring and Maintenance

### 8.1 Set Up Monitoring

1. **Cloud Functions Logs**:
   ```bash
   firebase functions:log
   ```

2. **Firebase Console**: Monitor usage and errors

3. **Google Cloud Console**: Monitor API usage and costs

### 8.2 Set Up Alerts

1. Go to Google Cloud Console → Monitoring
2. Create alerts for:
   - Function execution errors
   - High API usage
   - Storage quota warnings

### 8.3 Regular Maintenance

```bash
# Update dependencies
npm update
cd functions && npm update && cd ..

# Redeploy if needed
firebase deploy
```

## Troubleshooting

### Common Issues

1. **Function deployment fails**:
   - Check Google Cloud billing
   - Verify API permissions
   - Check function logs

2. **Authentication errors**:
   - Verify Firebase configuration
   - Check authorized domains
   - Verify API keys

3. **Storage upload fails**:
   - Check storage rules
   - Verify bucket permissions
   - Check file size limits

4. **AI analysis fails**:
   - Check Vertex AI API enablement
   - Verify model availability
   - Check quota limits

### Debug Commands

```bash
# Check Firebase project
firebase projects:list

# Check current project
firebase use

# View function logs
firebase functions:log --only analyzeCraftImage

# Test functions locally
firebase emulators:start --only functions
```

## Security Checklist

- [ ] Firestore rules deployed and tested
- [ ] Storage rules deployed and tested
- [ ] No API keys in client-side code
- [ ] CORS properly configured
- [ ] Authentication domains configured
- [ ] Cloud Function permissions minimal
- [ ] Environment variables secured

## Performance Optimization

1. **Enable CDN**: Firebase Hosting uses global CDN
2. **Image Optimization**: Use Next.js Image component
3. **Caching**: Configure appropriate cache headers
4. **Database Indexes**: Deploy Firestore indexes
5. **Function Optimization**: Monitor cold starts and memory usage

## Cost Optimization

1. **Monitor API Usage**: Set up billing alerts
2. **Optimize Function Calls**: Cache results when possible
3. **Image Compression**: Compress images before upload
4. **Database Queries**: Use efficient queries and indexes
5. **Storage Lifecycle**: Set up automatic cleanup policies

## Backup and Recovery

1. **Firestore Backup**: Enable automatic backups
2. **Storage Backup**: Use Cloud Storage lifecycle policies
3. **Function Code**: Keep in version control
4. **Configuration**: Document all environment variables

Your Artisan Hub application should now be fully deployed and running in production! 🎉
