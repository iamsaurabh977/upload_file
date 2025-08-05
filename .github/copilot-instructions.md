<!-- Use this file to provide workspace-specific custom instructions to Copilot. For more details, visit https://code.visualstudio.com/docs/copilot/copilot-customization#_use-a-githubcopilotinstructionsmd-file -->

This is a Next.js 14 file upload system with authentication-based access control.

## Project Structure
- Uses App Router with TypeScript
- MongoDB for file metadata storage
- Local file storage in `/uploads` directory (protected by middleware)
- Three authentication types: public, token-based, and user-based

## Key Features
- File upload with form data handling
- Dynamic download routes with authentication enforcement
- Security middleware to prevent direct access to uploads
- Clean UI with Tailwind CSS

## Authentication Types
1. **Public**: No authentication required
2. **Token**: Requires a specific token (stored with file metadata)
3. **User**: Requires user authentication (basic implementation)

## API Routes
- `POST /api/upload` - Upload files with auth type
- `GET /api/download/[filename]` - Download files with auth check
- `GET /api/files` - List all files (metadata only)

## Security Features
- Direct upload directory access blocked by middleware
- File streaming instead of direct file serving
- JWT token utilities for user authentication
- Input validation and error handling

When working on this project, prioritize:
- Security best practices
- Proper error handling
- Type safety with TypeScript
- Clean, accessible UI components
