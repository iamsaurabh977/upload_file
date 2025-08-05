import { NextRequest, NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';
import { getDatabase } from '@/lib/mongodb';
import { saveFileMetadata } from '@/lib/fileStorage';
import { FileDocument } from '@/types/database';
import crypto from 'crypto';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const authType = formData.get('authType') as string;
    
    // Basic Auth credentials
    const username = formData.get('username') as string;
    const password = formData.get('password') as string;
    
    // Header Auth credentials
    const authKey = formData.get('authKey') as string;
    const authValue = formData.get('authValue') as string;
    
    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    if (!authType || !['public', 'basic', 'header'].includes(authType)) {
      return NextResponse.json({ error: 'Invalid auth type' }, { status: 400 });
    }

    // Validate required fields based on auth type
    if (authType === 'basic' && (!username || !password)) {
      return NextResponse.json({ error: 'Username and password required for basic auth' }, { status: 400 });
    }

    if (authType === 'header' && (!authKey || !authValue)) {
      return NextResponse.json({ error: 'Auth key and value required for header auth' }, { status: 400 });
    }

    // Generate unique filename
    const uniqueId = crypto.randomUUID();
    const fileExtension = path.extname(file.name);
    const filename = `${uniqueId}${fileExtension}`;
    
    // Create uploads directory if it doesn't exist
    const uploadsDir = path.join(process.cwd(), 'uploads');
    if (!existsSync(uploadsDir)) {
      await mkdir(uploadsDir, { recursive: true });
    }

    // Save file to disk
    const filePath = path.join(uploadsDir, filename);
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    await writeFile(filePath, buffer);

    // Prepare file metadata
    const fileDocument: FileDocument = {
      filename,
      originalName: file.name,
      authType: authType as 'public' | 'basic' | 'header',
      filePath: `uploads/${filename}`,
      mimeType: file.type,
      size: file.size,
      createdAt: new Date(),
    };

    // Add authentication data based on type
    if (authType === 'basic') {
      fileDocument.basicAuth = {
        username,
        password, // In production, this should be hashed with bcrypt
      };
    }

    if (authType === 'header') {
      fileDocument.headerAuth = {
        key: authKey,
        value: authValue,
      };
    }

    // Save metadata to database (with fallback to file storage)
    let fileId: string;
    
    try {
      // Try MongoDB first
      const db = await getDatabase();
      const filesCollection = db.collection<FileDocument>('files');
      const result = await filesCollection.insertOne(fileDocument);
      fileId = result.insertedId.toString();
    } catch (dbError) {
      console.log('MongoDB unavailable, using file storage fallback');
      // Fallback to file-based storage
      fileId = await saveFileMetadata(fileDocument);
    }

    return NextResponse.json({
      success: true,
      fileId,
      filename,
      downloadUrl: `/api/download/${filename}`,
    });

  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { error: 'Failed to upload file' },
      { status: 500 }
    );
  }
}
