import { NextRequest, NextResponse } from 'next/server';
import { getDatabase } from '@/lib/mongodb';
import { getFileMetadata } from '@/lib/fileStorage';
import { FileDocument } from '@/types/database';
import { createReadStream, existsSync } from 'fs';
import path from 'path';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ filename: string }> }
) {
  try {
    const { filename } = await params;
    
    // Get file metadata from database (with fallback to file storage)
    let fileDoc: FileDocument | null = null;
    
    try {
      // Try MongoDB first
      const db = await getDatabase();
      const filesCollection = db.collection<FileDocument>('files');
      fileDoc = await filesCollection.findOne({ filename });
    } catch (dbError) {
      console.log('MongoDB unavailable, using file storage fallback');
      // Fallback to file-based storage
      fileDoc = await getFileMetadata(filename);
    }

    if (!fileDoc) {
      return NextResponse.json({ error: 'File not found' }, { status: 404 });
    }

    // Check authentication based on authType
    if (fileDoc.authType === 'basic') {
      // Handle Basic Auth specially to trigger browser popup
      if (!fileDoc.basicAuth) {
        return NextResponse.json({ error: 'Basic auth not configured for this file' }, { status: 500 });
      }

      const authHeader = request.headers.get('authorization');
      if (!authHeader || !authHeader.startsWith('Basic ')) {
        return new NextResponse('Basic authentication required', {
          status: 401,
          headers: {
            'WWW-Authenticate': 'Basic realm="File Download"',
            'Content-Type': 'text/plain',
          },
        });
      }

      try {
        // Decode Basic auth
        const base64Credentials = authHeader.split(' ')[1];
        const credentials = Buffer.from(base64Credentials, 'base64').toString('ascii');
        const [username, password] = credentials.split(':');

        if (username !== fileDoc.basicAuth.username || password !== fileDoc.basicAuth.password) {
          return new NextResponse('Invalid credentials', {
            status: 401,
            headers: {
              'WWW-Authenticate': 'Basic realm="File Download"',
              'Content-Type': 'text/plain',
            },
          });
        }
      } catch (error) {
        return new NextResponse('Invalid authorization header format', {
          status: 400,
          headers: {
            'WWW-Authenticate': 'Basic realm="File Download"',
            'Content-Type': 'text/plain',
          },
        });
      }
    } else {
      // Handle other auth types
      const authResult = await checkAuthentication(request, fileDoc);
      if (!authResult.authorized) {
        return NextResponse.json(
          { error: authResult.message },
          { status: authResult.status }
        );
      }
    }

    // Check if file exists on disk
    const filePath = path.join(process.cwd(), fileDoc.filePath);
    if (!existsSync(filePath)) {
      return NextResponse.json(
        { error: 'File not found on disk' },
        { status: 404 }
      );
    }

    // Stream the file
    const fileStream = createReadStream(filePath);
    const readableStream = new ReadableStream({
      start(controller) {
        fileStream.on('data', (chunk) => {
          controller.enqueue(chunk);
        });
        fileStream.on('end', () => {
          controller.close();
        });
        fileStream.on('error', (error) => {
          controller.error(error);
        });
      },
    });

    return new NextResponse(readableStream, {
      headers: {
        'Content-Type': fileDoc.mimeType || 'application/octet-stream',
        'Content-Disposition': `attachment; filename="${fileDoc.originalName}"`,
        'Content-Length': fileDoc.size.toString(),
      },
    });

  } catch (error) {
    console.error('Download error:', error);
    return NextResponse.json(
      { error: 'Failed to download file' },
      { status: 500 }
    );
  }
}

async function checkAuthentication(
  request: NextRequest,
  fileDoc: FileDocument
): Promise<{ authorized: boolean; message?: string; status?: number }> {
  switch (fileDoc.authType) {
    case 'public':
      return { authorized: true };

    case 'header':
      if (!fileDoc.headerAuth) {
        return {
          authorized: false,
          message: 'Header auth not configured for this file',
          status: 500,
        };
      }

      // Check both HTTP header and query parameter
      let providedValue = request.headers.get(fileDoc.headerAuth.key.toLowerCase());
      
      // If not found in headers, check query parameters
      if (!providedValue) {
        providedValue = request.nextUrl.searchParams.get(fileDoc.headerAuth.key.toLowerCase());
      }
      
      if (!providedValue) {
        return {
          authorized: false,
          message: `Header '${fileDoc.headerAuth.key}' required for this file (can be provided as header or query parameter)`,
          status: 401,
        };
      }

      if (providedValue !== fileDoc.headerAuth.value) {
        return {
          authorized: false,
          message: 'Invalid header/parameter value',
          status: 403,
        };
      }

      return { authorized: true };

    default:
      return {
        authorized: false,
        message: 'Unknown authentication type',
        status: 500,
      };
  }
}
