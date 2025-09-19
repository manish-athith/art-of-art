# Artisan Hub

A Next.js + TypeScript platform for artisans to showcase their crafts with AI-powered descriptions and tags using Google Cloud Vision and Vertex AI (Gemini).

## Features

- 🎨 **Craft Upload**: Upload craft photos with drag-and-drop interface
- 🤖 **AI Analysis**: Automatic description and tag generation using Google Cloud Vision + Gemini
- 👤 **Artisan Profiles**: Create and manage artisan profiles
- 🖼️ **Craft Gallery**: Browse and discover crafts from the community
- 🔐 **Authentication**: Secure user authentication with Firebase Auth
- 📱 **Responsive Design**: Mobile-first design with Tailwind CSS

## Tech Stack

- **Frontend**: Next.js 14, TypeScript, Tailwind CSS
- **Backend**: Firebase Cloud Functions (Node.js 18)
- **Database**: Firestore
- **Storage**: Firebase Cloud Storage
- **Authentication**: Firebase Auth
- **AI Services**: Google Cloud Vision API, Vertex AI (Gemini)
- **Deployment**: Firebase Hosting + Cloud Functions

## Prerequisites

- Node.js 18+
- Firebase CLI
- Google Cloud Project with billing enabled
- Firebase project

## Setup Instructions

### 1. Clone and Install Dependencies

```bash
# Install frontend dependencies
npm install

# Install functions dependencies
cd functions
npm install
cd ..
```

### 2. Firebase Setup

1. Create a new Firebase project at [console.firebase.google.com](https://console.firebase.google.com)
2. Enable Authentication, Firestore, and Storage
3. Initialize Firebase in your project:

```bash
firebase login
firebase init
```

Select:
- ✅ Firestore
- ✅ Functions
- ✅ Hosting
- ✅ Storage

### 3. Google Cloud Setup

1. Enable the following APIs in Google Cloud Console:
   - Cloud Vision API
   - Vertex AI API
   - Cloud Storage API

2. Set up Application Default Credentials:

```bash
gcloud auth application-default login
```

### 4. Environment Variables

1. Copy the environment file:
```bash
cp env.example .env.local
```

2. Update `.env.local` with your Firebase credentials:
```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key_here
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
NEXT_PUBLIC_CLOUD_FUNCTION_URL=https://your-region-your-project-id.cloudfunctions.net/analyzeCraftImage
```

3. Set Cloud Function environment variables:
```bash
firebase functions:config:set gcp.project_id="your-project-id"
firebase functions:config:set gcp.region="us-central1"
firebase functions:config:set vertex_ai.model="gemini-1.5-flash"
firebase functions:config:set vision_api.model="vision-1.0"
```

### 5. Deploy Cloud Functions

```bash
firebase deploy --only functions
```

After deployment, update your `.env.local` with the actual Cloud Function URL.

### 6. Deploy Frontend

```bash
npm run build
firebase deploy --only hosting
```

## 🚀 Deployment

### Deploying to Firebase (Recommended)

1. **Login to Firebase**
   ```bash
   firebase login
   ```

2. **Initialize Firebase in your project**
   ```bash
   firebase init
   ```
   - Select: **Hosting**, **Functions**, **Firestore**, **Storage**
   - Choose your **existing Firebase project** when prompted
   - For Hosting, set the public directory to `out` (if using Next.js static export) or leave as default for SSR

3. **Set Firebase Functions config for Vertex AI / GCP**
   ```bash
   firebase functions:config:set vertex.project_id="your-gcp-project-id" vertex.location="us-central1" vertex.model_id="gemini-1.5-pro"
   ```

4. **Deploy Functions and Hosting**
   ```bash
   firebase deploy --only functions,hosting
   ```

---

### Optional: Deploying the Frontend to Vercel

1. **Push your code to GitHub (or your preferred Git provider).**
2. **Go to [Vercel](https://vercel.com/) and import your repository.**
3. **Set the following environment variables in your Vercel project settings:**
   - `NEXT_PUBLIC_FIREBASE_API_KEY`
   - `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
   - `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
   - `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
   - `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
   - `NEXT_PUBLIC_FIREBASE_APP_ID`
   - `NEXT_PUBLIC_CLOUD_FUNCTION_URL` (URL of your deployed Firebase Function, if calling it directly from the frontend)

4. **(Optional) For SSR/ISR, set up a custom server or use Vercel’s Next.js support.**

5. **Deploy!**  
   Vercel will automatically build and deploy your frontend on every push to your main branch.

---

**Tip:**  
- For production, make sure your Firebase security rules are strict and tested.
- You can use both Firebase Hosting (for SSR or static) and Vercel (for static/ISR) depending on your needs.

## Development

### Local Development

1. Start the development server:
```bash
npm run dev
```

2. Start Firebase emulators (optional):
```bash
firebase emulators:start
```

The app will be available at `http://localhost:3000`.

### Project Structure

```
artisan-hub/
├── app/                    # Next.js app directory
│   ├── craft/[id]/        # Individual craft pages
│   ├── artisan/[id]/      # Artisan profile pages
│   ├── upload/            # Craft upload page
│   └── globals.css        # Global styles
├── components/            # React components
│   ├── AuthProvider.tsx   # Authentication context
│   ├── CraftCard.tsx      # Craft display component
│   ├── CraftUploadForm.tsx # Upload form
│   └── ...
├── functions/             # Cloud Functions
│   ├── index.js          # Main function
│   └── package.json      # Functions dependencies
├── lib/                   # Utility libraries
│   ├── firebase.ts       # Firebase configuration
│   ├── auth.ts           # Authentication utilities
│   ├── storage.ts        # Storage utilities
│   └── api.ts            # API utilities
├── types/                 # TypeScript type definitions
└── firebase.json         # Firebase configuration
```

## Security

- No service account keys in frontend code
- Application Default Credentials for Cloud Functions
- Firestore security rules for data access control
- Storage rules for file access control
- CORS configuration for Cloud Functions

## API Endpoints

### Cloud Function: `analyzeCraftImage`

**POST** `/analyzeCraftImage`

Analyzes a craft image and returns AI-generated description and tags.

**Request Body:**
```json
{
  "imageUrl": "https://firebasestorage.googleapis.com/...",
  "artisanId": "user_uid"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "description": "Beautiful hand-carved wooden bowl...",
    "tags": ["wood", "handmade", "bowl", "carving"],
    "materials": ["wood", "varnish"],
    "techniques": ["carving", "sanding"]
  }
}
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details.

## Support

For issues and questions:
1. Check the GitHub Issues
2. Create a new issue with detailed description
3. Include error logs and steps to reproduce

## Roadmap

- [ ] Advanced search and filtering
- [ ] Craft categories and collections
- [ ] Social features (likes, comments, follows)
- [ ] Marketplace integration
- [ ] Mobile app (React Native)
- [ ] Advanced AI features (style analysis, pricing suggestions)
