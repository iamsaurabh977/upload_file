'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function AccessPage() {
  const [filename, setFilename] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [authKey, setAuthKey] = useState('');
  const [authValue, setAuthValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    success: boolean;
    message?: string;
    error?: string;
  } | null>(null);

  const handleDownload = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!filename.trim()) {
      alert('Please enter a filename');
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const headers: Record<string, string> = {};
      
      // Add Basic Auth if provided
      if (username.trim() && password.trim()) {
        const credentials = Buffer.from(`${username}:${password}`).toString('base64');
        headers['Authorization'] = `Basic ${credentials}`;
      }
      
      // Add custom header auth if provided
      if (authKey.trim() && authValue.trim()) {
        headers[authKey] = authValue;
      }

      const url = new URL(`/api/download/${encodeURIComponent(filename)}`, window.location.origin);

      const response = await fetch(url.toString(), {
        headers,
      });

      if (response.ok) {
        // Get the blob and create download link
        const blob = await response.blob();
        const downloadUrl = window.URL.createObjectURL(blob);
        
        // Get filename from Content-Disposition header or use provided filename
        const contentDisposition = response.headers.get('Content-Disposition');
        let downloadFilename = filename;
        
        if (contentDisposition) {
          const filenameMatch = contentDisposition.match(/filename="(.+)"/);
          if (filenameMatch) {
            downloadFilename = filenameMatch[1];
          }
        }

        // Create temporary download link
        const a = document.createElement('a');
        a.href = downloadUrl;
        a.download = downloadFilename;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(downloadUrl);
        document.body.removeChild(a);

        setResult({
          success: true,
          message: 'File downloaded successfully!',
        });
      } else {
        const errorData = await response.json();
        setResult({
          success: false,
          error: errorData.error || `Download failed (${response.status})`,
        });
      }
    } catch (err) {
      setResult({
        success: false,
        error: 'Network error occurred',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md mx-auto">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900">Access File</h1>
          <p className="mt-2 text-sm text-gray-600">
            Download a file by providing its filename and authentication
          </p>
        </div>

        <div className="mt-8 bg-white py-8 px-6 shadow rounded-lg sm:px-10">
          <form onSubmit={handleDownload} className="space-y-6">
            <div>
              <label htmlFor="filename" className="block text-sm font-medium text-gray-700">
                Filename
              </label>
              <div className="mt-1">
                <input
                  id="filename"
                  type="text"
                  value={filename}
                  onChange={(e) => setFilename(e.target.value)}
                  placeholder="Enter filename (e.g., abc123-def456-ghi789.pdf)"
                  required
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                />
              </div>
              <p className="mt-1 text-xs text-gray-500">
                The unique filename returned after upload
              </p>
            </div>

            <div>
              <label htmlFor="username" className="block text-sm font-medium text-gray-700">
                Username (for Basic Auth)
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
              <p className="mt-1 text-xs text-gray-500">
                Required for basic auth protected files
              </p>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                Password (for Basic Auth)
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
                Required for basic auth protected files
              </p>
            </div>

            <div>
              <label htmlFor="auth-key" className="block text-sm font-medium text-gray-700">
                Auth Key (for Header Auth)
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
              <p className="mt-1 text-xs text-gray-500">
                Required for header auth protected files
              </p>
            </div>

            <div>
              <label htmlFor="auth-value" className="block text-sm font-medium text-gray-700">
                Auth Value (for Header Auth)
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
                Required for header auth protected files
              </p>
            </div>

            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Downloading...' : 'Download File'}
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
                        Success!
                      </h3>
                      <div className="mt-2 text-sm text-green-700">
                        <p>{result.message}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-red-50 border border-red-200 rounded-md p-4">
                  <div className="flex">
                    <div className="ml-3">
                      <h3 className="text-sm font-medium text-red-800">
                        Download Failed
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

          <div className="mt-6 p-4 bg-blue-50 rounded-md">
            <h4 className="text-sm font-medium text-blue-800 mb-2">Authentication Guide:</h4>
            <ul className="text-xs text-blue-700 space-y-1">
              <li><strong>Public files:</strong> No authentication needed</li>
              <li><strong>Basic Auth files:</strong> Provide username and password</li>
              <li><strong>Header Auth files:</strong> Provide the custom header key and value</li>
            </ul>
          </div>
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
