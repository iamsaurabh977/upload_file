# File Upload System with Authentication

A Next.js application that provides secure file uploads with different authentication types and controlled access.

## Features

- **Multiple Authentication Types**: Support for public, token-based, and user-based file access
- **Secure File Storage**: Files stored locally with protected access
- **Dynamic Download Routes**: Authentication-enforced file downloads
- **Clean UI**: Modern interface built with Tailwind CSS
- **MongoDB Integration**: Metadata storage with MongoDB
- **Security Middleware**: Prevents direct access to upload directory

## Authentication Types

### 1. Public Files
- No authentication required
- Anyone can download with the filename

### 2. Token-Protected Files
- Requires a specific token to access
- Token is set during upload and required for download
- Token can be provided via:
  - `Authorization: Bearer <token>` header
  - `?token=<token>` query parameter

### 3. User-Protected Files
- Requires user authentication
- Uses JWT tokens for user verification
- Files can be restricted to the uploader

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── upload/route.ts          # File upload endpoint
│   │   ├── download/[filename]/route.ts  # Dynamic download route
│   │   └── files/route.ts           # File listing endpoint
│   ├── upload/page.tsx              # Upload form page
│   ├── access/page.tsx              # File access page
│   └── page.tsx                     # Home page
├── lib/
│   ├── mongodb.ts                   # MongoDB connection
│   └── auth.ts                      # Authentication utilities
├── types/
│   └── database.ts                  # TypeScript interfaces
└── middleware.ts                    # Security middleware
```

## Setup Instructions

### 1. Environment Variables

Create a `.env.local` file in the root directory:

```env
MONGODB_URI=mongodb://localhost:27017/fileupload
NEXTAUTH_SECRET=your-secret-key-here
NEXTAUTH_URL=http://localhost:3000
JWT_SECRET=your-jwt-secret-here
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Setup MongoDB

Make sure MongoDB is running locally, or update the `MONGODB_URI` to point to your MongoDB instance.

### 4. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

## Usage

### Uploading Files

1. Navigate to `/upload` or click "Upload Files" on the home page
2. Select a file
3. Choose authentication type:
   - **Public**: No additional configuration needed
   - **Token**: Enter a custom token that will be required for download
   - **User**: File will require user authentication
4. Click "Upload File"
5. Save the returned filename and download URL

### Accessing Files

1. Navigate to `/access` or click "Access Files" on the home page
2. Enter the filename (returned from upload)
3. Provide authentication if required:
   - **Token files**: Enter the access token
   - **User files**: Enter a user authentication token
4. Click "Download File"

### API Usage

#### Upload File
```bash
curl -X POST http://localhost:3000/api/upload 
  -F "file=@example.pdf" 
  -F "authType=token" 
  -F "token=my-secret-token"
```

#### Download File
```bash
# Public file
curl http://localhost:3000/api/download/filename.pdf

# Token-protected file
curl -H "Authorization: Bearer my-secret-token" 
  http://localhost:3000/api/download/filename.pdf

# Or with query parameter
curl "http://localhost:3000/api/download/filename.pdf?token=my-secret-token"
```

## Database Schema

### Files Collection
```typescript
{
  _id: ObjectId,
  filename: string,           // Unique filename (UUID + extension)
  originalName: string,       // Original uploaded filename
  authType: 'public' | 'token' | 'user',
  filePath: string,          // Relative path to file
  mimeType: string,          // File MIME type
  size: number,              // File size in bytes
  createdAt: Date,           // Upload timestamp
  uploadedBy?: string,       // User ID (for user auth)
  token?: string             // Access token (for token auth)
}
```

## Security Features

- **Protected Upload Directory**: Direct access to `/uploads` is blocked by middleware
- **File Streaming**: Files are streamed rather than served directly
- **Input Validation**: All inputs are validated on the server
- **Error Handling**: Comprehensive error handling with appropriate HTTP status codes
- **Security Headers**: Added via middleware for additional protection

## Development

### Building for Production

```bash
npm run build
npm start
```

### Type Checking

```bash
npm run type-check
```

### Linting

```bash
npm run lint
```

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).
