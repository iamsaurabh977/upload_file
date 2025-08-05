#!/usr/bin/env node

// Demo script to test the file upload system
// Run with: node demo.js

const fs = require('fs');
const path = require('path');

// Create a sample test file
const testFilePath = path.join(__dirname, 'sample.txt');
const testContent = `This is a sample file for testing the upload system.
Created at: ${new Date().toISOString()}
This file can be used to test different authentication types.`;

fs.writeFileSync(testFilePath, testContent);

console.log('✅ Created sample test file: sample.txt');
console.log('');
console.log('🚀 Your file upload system is ready!');
console.log('');
console.log('📝 Next steps:');
console.log('1. Start MongoDB: mongod');
console.log('2. Open http://localhost:3002');
console.log('3. Try uploading the sample.txt file with different auth types');
console.log('4. Test downloading files from the access page');
console.log('');
console.log('🔧 API Endpoints:');
console.log('- POST /api/upload - Upload files');
console.log('- GET /api/download/[filename] - Download files');
console.log('- GET /api/files - List files');
console.log('');
console.log('📊 Test different auth types:');
console.log('- Public: No authentication needed');
console.log('- Token: Use a custom token like "my-secret-token"');
console.log('- User: Use any user token for demo (like "user123")');
