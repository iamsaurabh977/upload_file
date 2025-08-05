'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [authType, setAuthType] = useState<'public' | 'basic' | 'header'>('public');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [authKey, setAuthKey] = useState('');
  const [authValue, setAuthValue] = useState('');
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState<{
    success: boolean;
    filename?: string;
    downloadUrl?: string;
    error?: string;
  } | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!file) {
      alert('Please select a file');
      return;
    }

    if (authType === 'basic' && (!username.trim() || !password.trim())) {
      alert('Please enter both username and password for basic authentication');
      return;
    }

    if (authType === 'header' && (!authKey.trim() || !authValue.trim())) {
      alert('Please enter both auth key and value for header authentication');
      return;
    }

    setUploading(true);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('authType', authType);
      
      if (authType === 'basic') {
        formData.append('username', username);
        formData.append('password', password);
      }

      if (authType === 'header') {
        formData.append('authKey', authKey);
        formData.append('authValue', authValue);
      }

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();
      
      if (response.ok) {
        setResult({
          success: true,
          filename: data.filename,
          downloadUrl: data.downloadUrl,
        });
        setFile(null);
        setUsername('');
        setPassword('');
        setAuthKey('');
        setAuthValue('');
        // Reset form
        const fileInput = document.getElementById('file-input') as HTMLInputElement;
        if (fileInput) fileInput.value = '';
      } else {
        setResult({
          success: false,
          error: data.error || 'Upload failed',
        });
      }
    } catch (err) {
      setResult({
        success: false,
        error: 'Network error occurred',
      });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md mx-auto">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900">Upload File</h1>
          <p className="mt-2 text-sm text-gray-600">
            Upload a file with authentication requirements
          </p>
        </div>

        <div className="mt-8 bg-white py-8 px-6 shadow rounded-lg sm:px-10">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="file-input" className="block text-sm font-medium text-gray-700">
                Select File
              </label>
              <div className="mt-1">
                <input
                  id="file-input"
                  type="file"
                  onChange={handleFileChange}
                  required
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                />
              </div>
            </div>

            <div>
              <label htmlFor="auth-type" className="block text-sm font-medium text-gray-700">
                Authentication Type
              </label>
              <div className="mt-1">
                <select
                  id="auth-type"
                  value={authType}
                  onChange={(e) => setAuthType(e.target.value as 'public' | 'basic' | 'header')}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                >
                  <option value="public">Public (No authentication)</option>
                  <option value="basic">Basic Auth (Username & Password)</option>
                  <option value="header">Header Auth (Key & Value)</option>
                </select>
              </div>
            </div>

            {authType === 'basic' && (
              <>
                <div>
                  <label htmlFor="username" className="block text-sm font-medium text-gray-700">
                    Username
                  </label>
                  <div className="mt-1">
                    <input
                      id="username"
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Enter username"
                      className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                    Password
                  </label>
                  <div className="mt-1">
                    <input
                      id="password"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter password"
                      className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    />
                  </div>
                  <p className="mt-1 text-xs text-gray-500">
                    Username and password will be required to download this file
                  </p>
                </div>
              </>
            )}

            {authType === 'header' && (
              <>
                <div>
                  <label htmlFor="auth-key" className="block text-sm font-medium text-gray-700">
                    Auth Key
                  </label>
                  <div className="mt-1">
                    <input
                      id="auth-key"
                      type="text"
                      value={authKey}
                      onChange={(e) => setAuthKey(e.target.value)}
                      placeholder="e.g., X-API-Key, Authorization, X-Auth-Token"
                      className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="auth-value" className="block text-sm font-medium text-gray-700">
                    Auth Value
                  </label>
                  <div className="mt-1">
                    <input
                      id="auth-value"
                      type="text"
                      value={authValue}
                      onChange={(e) => setAuthValue(e.target.value)}
                      placeholder="Enter the auth value"
                      className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    />
                  </div>
                  <p className="mt-1 text-xs text-gray-500">
                    This key-value pair will be required in headers to download the file
                  </p>
                </div>
              </>
            )}

            <div>
              <button
                type="submit"
                disabled={uploading}
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {uploading ? 'Uploading...' : 'Upload File'}
              </button>
            </div>
          </form>

          {result && (
            <div className="mt-6">
              {result.success ? (
                <div className="bg-green-50 border border-green-200 rounded-md p-4">
                  <div className="flex">
                    <div className="ml-3">
                      <h3 className="text-sm font-medium text-green-800">
                        Upload Successful!
                      </h3>
                      <div className="mt-2 text-sm text-green-700">
                        <p>Filename: <code className="font-mono bg-green-100 px-1 rounded">{result.filename}</code></p>
                        <p className="mt-1">
                          Download URL: 
                          <code className="font-mono bg-green-100 px-1 rounded ml-1">
                            {result.downloadUrl}
                          </code>
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-red-50 border border-red-200 rounded-md p-4">
                  <div className="flex">
                    <div className="ml-3">
                      <h3 className="text-sm font-medium text-red-800">
                        Upload Failed
                      </h3>
                      <div className="mt-2 text-sm text-red-700">
                        <p>{result.error}</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="mt-6 text-center">
          <Link
            href="/"
            className="text-indigo-600 hover:text-indigo-500 text-sm font-medium"
          >
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
