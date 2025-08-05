import { NextResponse } from 'next/server';
import { getDatabase } from '@/lib/mongodb';
import { getAllFiles } from '@/lib/fileStorage';
import { FileDocument } from '@/types/database';

export async function GET() {
  try {
    let files: FileDocument[] = [];
    
    try {
      // Try MongoDB first
      const db = await getDatabase();
      const filesCollection = db.collection<FileDocument>('files');
      
      // Get all files but exclude sensitive information
      const dbFiles = await filesCollection
        .find({})
        .project({
          filename: 1,
          originalName: 1,
          authType: 1,
          mimeType: 1,
          size: 1,
          createdAt: 1,
          // Exclude token and uploadedBy for security
          token: 0,
          uploadedBy: 0,
        })
        .sort({ createdAt: -1 })
        .toArray();
      
      files = dbFiles as FileDocument[];
    } catch (dbError) {
      console.log('MongoDB unavailable, using file storage fallback');
      // Fallback to file-based storage
      const allFiles = await getAllFiles();
      files = allFiles.map(file => ({
        filename: file.filename,
        originalName: file.originalName,
        authType: file.authType,
        mimeType: file.mimeType,
        size: file.size,
        createdAt: file.createdAt,
        filePath: file.filePath,
        // Exclude sensitive data
      }));
    }

    return NextResponse.json({
      success: true,
      files: files.map(file => ({
        filename: file.filename,
        originalName: file.originalName,
        authType: file.authType,
        mimeType: file.mimeType,
        size: file.size,
        createdAt: file.createdAt,
        downloadUrl: `/api/download/${file.filename}`,
      })),
    });

  } catch (error) {
    console.error('Files list error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch files' },
      { status: 500 }
    );
  }
}
