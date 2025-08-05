export interface FileDocument {
  _id?: string;
  filename: string;
  originalName: string;
  authType: 'public' | 'basic' | 'header';
  filePath: string;
  mimeType: string;
  size: number;
  createdAt: Date;
  uploadedBy?: string; // user ID for user-authenticated files
  // Basic Auth credentials
  basicAuth?: {
    username: string;
    password: string; // This should be hashed in production
  };
  // Header Auth credentials
  headerAuth?: {
    key: string;
    value: string;
  };
}

export interface User {
  _id?: string;
  username: string;
  email: string;
  password: string;
  createdAt: Date;
}
