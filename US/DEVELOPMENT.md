# Development Guide - Artisan Hub

This guide covers the development setup, testing, and deployment process for the Artisan Hub application.

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Run tests
npm test

# Format code
npm run format
```

## 📁 Project Structure

```
artisan-hub/
├── .github/workflows/     # GitHub Actions CI/CD
├── .vscode/              # VS Code settings and extensions
├── __tests__/            # Test files
├── components/           # React components
├── functions/            # Firebase Cloud Functions
├── lib/                  # Utility libraries
├── pages/                # Next.js pages
├── src/                  # Source code
├── styles/               # Global styles
└── types/                # TypeScript type definitions
```

## 🛠️ Development Tools

### Code Quality

- **ESLint** - Code linting and style enforcement
- **Prettier** - Code formatting
- **TypeScript** - Type checking
- **Husky** - Git hooks (optional)

### Testing

- **Jest** - Test runner and assertion library
- **React Testing Library** - Component testing utilities
- **Firebase Mocks** - Mocked Firebase services

### CI/CD

- **GitHub Actions** - Automated testing and deployment
- **Firebase Hosting** - Static site hosting
- **Firebase Functions** - Serverless backend

## 📝 Available Scripts

### Development
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
```

### Code Quality
```bash
npm run lint         # Run ESLint
npm run lint:fix     # Fix ESLint errors
npm run format       # Format code with Prettier
npm run format:check # Check code formatting
npm run type-check   # Run TypeScript type checking
```

### Testing
```bash
npm run test         # Run tests once
npm run test:watch   # Run tests in watch mode
npm run test:coverage # Run tests with coverage
npm run test:ci      # Run tests for CI
```

## 🧪 Testing

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

### Writing Tests

Tests are located in the `__tests__` directory and follow the naming convention:
- `*.test.ts` - Unit tests
- `*.test.tsx` - Component tests
- `*.spec.ts` - Integration tests

### Test Structure

```typescript
describe('ComponentName', () => {
  beforeEach(() => {
    // Setup
  });

  it('should render correctly', () => {
    // Test implementation
  });

  it('should handle user interaction', () => {
    // Test implementation
  });
});
```

### Mocking Firebase

Firebase services are automatically mocked in the test environment:

```typescript
// Firebase mocks are available globally
import { uploadImageAndCreateDoc } from '@/lib/uploadHelpers';

// Mock functions are available
expect(mockUploadBytesResumable).toHaveBeenCalled();
```

## 🔧 Configuration Files

### ESLint (`.eslintrc.js`)
- TypeScript support
- React and React Hooks rules
- Next.js specific rules
- Prettier integration

### Prettier (`.prettierrc`)
- Consistent code formatting
- Single quotes
- Semicolons
- 80 character line length

### Jest (`jest.config.js`)
- TypeScript support
- React Testing Library setup
- Firebase mocking
- Coverage reporting

### VS Code (`.vscode/`)
- Format on save
- ESLint integration
- Tailwind CSS support
- Jest integration

## 🚀 CI/CD Pipeline

### GitHub Actions Workflow

The CI pipeline runs on every push and pull request:

1. **Test** - Run linting, formatting, type checking, and tests
2. **Build** - Build the application
3. **Deploy Preview** - Deploy preview for pull requests
4. **Deploy Production** - Deploy to production on main branch
5. **Security Scan** - Run vulnerability scans
6. **Lighthouse** - Performance audits

### Environment Variables

Required for deployment:

```bash
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_SERVICE_ACCOUNT=your-service-account-json
GITHUB_TOKEN=your-github-token
```

## 🔥 Firebase Development

### Local Development

```bash
# Start Firebase emulators
firebase emulators:start

# Start with specific services
firebase emulators:start --only firestore,functions,storage
```

### Testing Firestore Rules

```bash
# Test security rules
firebase firestore:rules:test

# Test with emulator
firebase emulators:exec --only firestore "npm run test:rules"
```

### Deploying Functions

```bash
# Deploy all functions
firebase deploy --only functions

# Deploy specific function
firebase deploy --only functions:generateMarketing
```

## 📊 Code Coverage

Coverage reports are generated in the `coverage/` directory:

- **HTML Report** - `coverage/lcov-report/index.html`
- **LCOV Report** - `coverage/lcov.info`
- **JSON Report** - `coverage/coverage-final.json`

### Coverage Thresholds

- Branches: 70%
- Functions: 70%
- Lines: 70%
- Statements: 70%

## 🐛 Debugging

### VS Code Debugging

1. Set breakpoints in your code
2. Press F5 to start debugging
3. Select "Node.js" environment
4. Debug your tests or application

### Firebase Debugging

```bash
# View function logs
firebase functions:log

# View specific function logs
firebase functions:log --only generateMarketing
```

## 📚 Additional Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [Firebase Documentation](https://firebase.google.com/docs)
- [Jest Documentation](https://jestjs.io/docs/getting-started)
- [React Testing Library](https://testing-library.com/docs/react-testing-library/intro)
- [TypeScript Documentation](https://www.typescriptlang.org/docs)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests and linting
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.
