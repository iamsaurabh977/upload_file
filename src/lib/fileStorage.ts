import { writeFile, readFile, mkdir } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';
import { FileDocument } from '@/types/database';

const STORAGE_DIR = path.join(process.cwd(), 'data');
const FILES_DB = path.join(STORAGE_DIR, 'files.json');

// Ensure storage directory exists
async function ensureStorageDir() {
  if (!existsSync(STORAGE_DIR)) {
    await mkdir(STORAGE_DIR, { recursive: true });
  }
}

// Initialize files database
async function initializeFilesDB() {
  await ensureStorageDir();
  if (!existsSync(FILES_DB)) {
    await writeFile(FILES_DB, JSON.stringify([], null, 2));
  }
}

export async function saveFileMetadata(fileData: FileDocument): Promise<string> {
  await initializeFilesDB();
  
  try {
    const filesContent = await readFile(FILES_DB, 'utf-8');
    const files: FileDocument[] = JSON.parse(filesContent);
    
    // Generate a simple ID
    const id = Date.now().toString() + Math.random().toString(36).substr(2, 9);
    const fileWithId = { ...fileData, _id: id };
    
    files.push(fileWithId);
    await writeFile(FILES_DB, JSON.stringify(files, null, 2));
    
    return id;
  } catch (error) {
    console.error('Error saving file metadata:', error);
    throw new Error('Failed to save file metadata');
  }
}

export async function getFileMetadata(filename: string): Promise<FileDocument | null> {
  await initializeFilesDB();
  
  try {
    const filesContent = await readFile(FILES_DB, 'utf-8');
    const files: FileDocument[] = JSON.parse(filesContent);
    
    return files.find(file => file.filename === filename) || null;
  } catch (error) {
    console.error('Error reading file metadata:', error);
    return null;
  }
}

export async function getAllFiles(): Promise<FileDocument[]> {
  await initializeFilesDB();
  
  try {
    const filesContent = await readFile(FILES_DB, 'utf-8');
    return JSON.parse(filesContent);
  } catch (error) {
    console.error('Error reading files:', error);
    return [];
  }
}
